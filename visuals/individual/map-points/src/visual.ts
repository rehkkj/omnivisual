import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import { VisualSettings } from "./settings";

export class Visual implements powerbi.extensibility.visual.IVisual {
  private host: powerbi.extensibility.visual.IVisualHost;
  private root: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private selection: powerbi.extensibility.ISelectionManager;
  private fmt = new FormattingSettingsService();
  private settings = new VisualSettings();
  private category: powerbi.DataViewCategoryColumn | null = null;
  private categories: string[] = [];
  private values: number[] = [];
  private xValues: number[] = [];
  private yValues: number[] = [];
  private latitude: number[] = [];
  private longitude: number[] = [];
  private target = NaN;
  private comparison = NaN;
  private selected = new Set<number>();
  private raf = 0;
  private started = 0;

  constructor(options: powerbi.extensibility.visual.VisualConstructorOptions) {
    this.host = options.host;
    this.selection = this.host.createSelectionManager();
    this.root = document.createElement("div");
    this.root.className = "omni-map-points";
    this.canvas = document.createElement("canvas");
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute("aria-label", "Mapa de pontos");
    this.root.appendChild(this.canvas);
    options.element.appendChild(this.root);
    const context = this.canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D indisponivel");
    this.context = context;
    this.canvas.addEventListener("click", this.onClick);
    this.canvas.addEventListener("keydown", this.onKeyDown);
  }

  public update(options: powerbi.extensibility.visual.VisualUpdateOptions): void {
    const dv = options.dataViews?.[0];
    this.settings = this.fmt.populateFormattingSettingsModel(VisualSettings, dv);
    const categorical = dv?.categorical;
    this.category = categorical?.categories?.[0] ?? null;
    this.categories = this.category?.values.map(v => String(v ?? "")) ?? [];
    const columns = categorical?.values ? Array.from(categorical.values) : [];
    this.values = columns.find(c => c.source.roles?.value)?.values.map(v => typeof v === "number" ? v : NaN) ?? [];
    if (!this.values.length && columns[0]) this.values = columns[0].values.map(v => typeof v === "number" ? v : NaN);
    this.xValues = columns.find(c => c.source.roles?.x)?.values.map(v => typeof v === "number" ? v : NaN) ?? [];
    this.yValues = columns.find(c => c.source.roles?.y)?.values.map(v => typeof v === "number" ? v : NaN) ?? [];
    this.latitude = columns.find(c => c.source.roles?.latitude)?.values.map(v => typeof v === "number" ? v : NaN) ?? [];
    this.longitude = columns.find(c => c.source.roles?.longitude)?.values.map(v => typeof v === "number" ? v : NaN) ?? [];
    const targetValue = columns.find(c => c.source.roles?.target)?.values.find(v => typeof v === "number");
    const comparisonValue = columns.find(c => c.source.roles?.comparison)?.values.find(v => typeof v === "number");
    this.target = typeof targetValue === "number" ? targetValue : NaN;
    this.comparison = typeof comparisonValue === "number" ? comparisonValue : NaN;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.floor(options.viewport.width));
    const h = Math.max(1, Math.floor(options.viewport.height));
    this.canvas.width = Math.floor(w*dpr); this.canvas.height = Math.floor(h*dpr);
    this.canvas.style.width = w+"px"; this.canvas.style.height = h+"px";
    this.context.setTransform(dpr,0,0,dpr,0,0);
    this.started = performance.now();
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.render();
  }

  private format(value:number):string {
    const decimals=Math.max(0,Math.min(10,this.settings.chart.dataLabelDecimals?.value||2));
    const unit=String(this.settings.chart.dataLabelUnits?.value.value||"auto");
    const absolute=Math.abs(value);
    const selected=unit==="auto"?absolute>=1e9?"billions":absolute>=1e6?"millions":absolute>=1e3?"thousands":"none":unit;
    const scales:Record<string,{scale:number,suffix:string}>={none:{scale:1,suffix:""},thousands:{scale:1e3,suffix:" mil"},millions:{scale:1e6,suffix:" mi"},billions:{scale:1e9,suffix:" bi"}};
    const scale=scales[selected]||scales.none;
    return new Intl.NumberFormat("pt-BR",{minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(value/scale.scale)+scale.suffix;
  }

  private render = ():void => {
    const duration = this.settings.chart.duration?.value || 700;
    const animate = this.settings.chart.animate.value && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = animate ? Math.min(1,(performance.now()-this.started)/duration) : 1;
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    const context=this.context;
    const categories=this.categories;
    const values=this.values;
    const target=this.target;
    const comparison=this.comparison;
    const latitude=this.latitude;
    const longitude=this.longitude;
    const font=String(this.settings.chart.fontFamily?.value.value||"Segoe UI");
    if(this.settings.chart.transparentBackground?.value) context.clearRect(0,0,w,h);
    else { context.fillStyle=this.settings.chart.background.value.value; context.fillRect(0,0,w,h); }
    if((this.settings.chart.borderWidth?.value||0)>0){
      context.strokeStyle=this.settings.chart.borderColor?.value.value||"#cbd5e1";
      context.lineWidth=this.settings.chart.borderWidth?.value||0;
      context.strokeRect(context.lineWidth/2,context.lineWidth/2,w-context.lineWidth,h-context.lineWidth);
    }
    if(this.settings.chart.showGrid?.value){
      context.strokeStyle=this.settings.chart.axisLabelColor?.value.value||"#94a3b8";
      context.globalAlpha=.14; context.beginPath();
      if(this.settings.chart.verticalGrid?.value) for(let i=1;i<5;i++){context.moveTo(50+i*(w-70)/4,38);context.lineTo(50+i*(w-70)/4,h-38);}
      if(this.settings.chart.horizontalGrid?.value) for(let i=1;i<5;i++){context.moveTo(50,h-38-i*(h-76)/4);context.lineTo(w-20,h-38-i*(h-76)/4);}
      context.stroke(); context.globalAlpha=1;
    }
    if(this.settings.chart.showTitle?.value){
      const text=this.settings.chart.titleText?.value||this.settings.chart.title.value||"Mapa de pontos";
      const size=this.settings.chart.titleSize?.value||15;
      const weight=this.settings.chart.titleBold?.value?"700":"400";
      const style=this.settings.chart.titleItalic?.value?"italic ":"";
      context.font=style+weight+" "+size+"px "+font;
      context.fillStyle=this.settings.chart.titleColor?.value.value||"#17365d";
      const alignment=this.settings.chart.titleAlignment?.value.value||"left";
      context.textAlign=alignment==="center"?"center":alignment==="right"?"right":"left";
      const x=alignment==="center"?w/2:alignment==="right"?w-12:12;
      if(this.settings.chart.titleBackground?.value){const mw=context.measureText(text).width;const bx=alignment==="center"?x-mw/2-5:alignment==="right"?x-mw-5:x-5;context.fillStyle=this.settings.chart.titleBackgroundColor?.value.value||"#e8eef5";context.fillRect(bx,5,mw+10,size+12);}
      context.fillStyle=this.settings.chart.titleColor?.value.value||"#17365d";
      context.fillText(text,x,22);
      if(this.settings.chart.titleUnderline?.value){const mw=context.measureText(text).width;const bx=alignment==="center"?x-mw/2:alignment==="right"?x-mw:x;context.beginPath();context.moveTo(bx,26);context.lineTo(bx+mw,26);context.strokeStyle=context.fillStyle;context.stroke();}
      if(this.settings.chart.subtitle?.value){context.font=(this.settings.chart.subtitleSize?.value||11)+"px "+font;context.fillStyle=this.settings.chart.axisLabelColor?.value.value||"#526579";context.fillText(this.settings.chart.subtitle.value,x,39);}
    }
    const colors=["#075a8f","#2f6fed","#e5b72f","#2a9d8f","#e76f51","#26384a"];
    context.textAlign="center";
    this.drawGeographic(context,w,h,latitude,longitude,values,progress,colors);
    if (animate && progress<1) this.raf=requestAnimationFrame(this.render); else this.raf=0;
  };

  private drawColumns(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    if (!values.length) return; const min=Math.min(0,...values.filter(Number.isFinite)); const max=Math.max(1,...values.filter(Number.isFinite));
    const slot=(w-70)/values.length;
    for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const bw=Math.max(3,slot*.68);const bh=(values[i]-min)/(max-min)*(h-76)*progress;context.fillStyle=colors[i%colors.length];context.fillRect(50+i*slot+(slot-bw)/2,h-38-bh,bw,bh);if((this.settings.chart.showLabels.value || this.settings.chart.dataLabelEnabled?.value)){context.fillStyle=this.settings.chart.dataLabelColor?.value.value||context.fillStyle;context.font=(this.settings.chart.dataLabelBold?.value?"700 ":"")+ (this.settings.chart.dataLabelItalic?.value?"italic ":"")+(this.settings.chart.dataLabelSize?.value||11)+"px "+(this.settings.chart.fontFamily?.value.value||"Segoe UI");context.fillText(this.format(values[i]),50+i*slot+slot/2,h-42-bh);}}
  }
  private drawHorizontalBars(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    if (!values.length) return; const max=Math.max(1,...values.map(v=>Math.abs(v)).filter(Number.isFinite)); const slot=(h-60)/values.length;
    for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const bw=Math.abs(values[i])/max*(w-130)*progress;context.fillStyle=colors[i%colors.length];context.fillRect(values[i]>=0?54:54-bw,i*slot+34,bw,Math.max(8,slot-8));context.textAlign="right";context.fillStyle="#26384a";context.fillText(categories[i]||"",48,i*slot+34+slot/2);if((this.settings.chart.showLabels.value || this.settings.chart.dataLabelEnabled?.value)){context.textAlign="left";context.fillStyle="#26384a";context.fillStyle=this.settings.chart.dataLabelColor?.value.value||context.fillStyle;context.font=(this.settings.chart.dataLabelBold?.value?"700 ":"")+ (this.settings.chart.dataLabelItalic?.value?"italic ":"")+(this.settings.chart.dataLabelSize?.value||11)+"px "+(this.settings.chart.fontFamily?.value.value||"Segoe UI");context.fillText(this.format(values[i]),values[i]>=0?58+bw:58-bw,i*slot+34+slot/2);}}
  }
  private drawLine(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    if(!values.length)return;const finite=values.filter(Number.isFinite);const min=Math.min(0,...finite),max=Math.max(1,...finite);context.strokeStyle=colors[0];context.lineWidth=this.settings.chart.lineWidth?.value||2;context.beginPath();let first=true;
    for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const x=50+i*(w-70)/Math.max(1,values.length-1);const y=h-38-(values[i]-min)/(max-min)*(h-76)*progress;if(first){context.moveTo(x,y);first=false}else context.lineTo(x,y);}context.stroke();if(this.settings.chart.markers?.value){for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const x=50+i*(w-70)/Math.max(1,values.length-1);const y=h-38-(values[i]-min)/(max-min)*(h-76)*progress;context.beginPath();context.arc(x,y,3,0,Math.PI*2);context.fillStyle=colors[0];context.fill();}}
  }
  private drawArea(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    if(!values.length)return;const finite=values.filter(Number.isFinite);const min=Math.min(0,...finite),max=Math.max(1,...finite);context.beginPath();let lastX=50,lastY=h-38;
    for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const x=50+i*(w-70)/Math.max(1,values.length-1);const y=h-38-(values[i]-min)/(max-min)*(h-76)*progress;if(i===0)context.moveTo(x,h-38);context.lineTo(x,y);lastX=x;lastY=y;}context.lineTo(lastX,h-38);context.closePath();context.globalAlpha=.42;context.fillStyle=colors[0];context.fill();context.globalAlpha=1;context.strokeStyle=colors[0];context.stroke();
  }
  private drawScatter(context:CanvasRenderingContext2D,w:number,h:number,progress:number,colors:string[]):void {
    const xs=this.xValues,ys=this.yValues;const finite=xs.map((x,i)=>({x,y:ys[i]})).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));if(!finite.length)return;const minX=Math.min(...finite.map(p=>p.x)),maxX=Math.max(minX+1,...finite.map(p=>p.x));const minY=Math.min(...finite.map(p=>p.y)),maxY=Math.max(minY+1,...finite.map(p=>p.y));
    if(this.settings.chart.quadrants?.value){context.strokeStyle="#b8c7d5";context.beginPath();context.moveTo(w/2,38);context.lineTo(w/2,h-38);context.moveTo(50,h/2);context.lineTo(w-20,h/2);context.stroke();}
    const bubbleSize=this.settings.chart.bubbleSize?.value||5;
    for(const point of finite){const x=50+(point.x-minX)/(maxX-minX)*(w-70);const y=h-38-(point.y-minY)/(maxY-minY)*(h-76)*progress;context.beginPath();context.arc(x,y,bubbleSize,0,Math.PI*2);context.fillStyle=colors[0];context.globalAlpha=.78;context.fill();context.globalAlpha=1;}
  }
  private drawKpi(context:CanvasRenderingContext2D,w:number,h:number,values:number[],target:number,comparison:number,progress:number,colors:string[]):void {
    const value=(values[0]||0)*progress;context.textAlign="center";context.fillStyle=colors[0];context.font="600 38px Segoe UI";context.fillStyle=this.settings.chart.dataLabelColor?.value.value||context.fillStyle;context.font=(this.settings.chart.dataLabelBold?.value?"700 ":"")+ (this.settings.chart.dataLabelItalic?.value?"italic ":"")+(this.settings.chart.dataLabelSize?.value||11)+"px "+(this.settings.chart.fontFamily?.value.value||"Segoe UI");context.fillText(this.format(value),w/2,h/2);context.fillStyle="#526579";context.font="13px Segoe UI";if(this.settings.chart.showTrend?.value)context.fillText("Meta: "+(Number.isFinite(target)?this.format(target):"--"),w/2,h/2+32);if(this.settings.chart.showVariance?.value&&Number.isFinite(comparison))context.fillText("Variacao: "+this.format(comparison),w/2,h/2+52);
  }
  private drawTable(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number):void {
    const row=Math.max(28,Math.min(44,(h-54)/Math.max(1,values.length)));context.fillStyle="#e8eef5";context.fillRect(12,42,w-24,row);context.fillStyle="#17365d";context.textAlign="left";context.fillText("Categoria",20,42+row/2);context.textAlign="right";context.fillText("Valor",w-20,42+row/2);
    for(let i=0;i<values.length&&42+(i+1)*row<h;i++){const y=42+(i+1)*row;context.fillStyle=i%2?"#f4f7fa":"#fff";context.fillRect(12,y,w-24,row);context.fillStyle="#26384a";context.textAlign="left";context.fillText(categories[i]||"",20,y+row/2);context.textAlign="right";context.fillStyle=this.settings.chart.dataLabelColor?.value.value||context.fillStyle;context.font=(this.settings.chart.dataLabelBold?.value?"700 ":"")+ (this.settings.chart.dataLabelItalic?.value?"italic ":"")+(this.settings.chart.dataLabelSize?.value||11)+"px "+(this.settings.chart.fontFamily?.value.value||"Segoe UI");context.fillText(this.format(values[i]),w-20,y+row/2);}
  }
  private drawMatrix(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number):void {
    this.drawTable(context,w,h,categories,values,progress);context.strokeStyle="#cbd5e1";context.beginPath();context.moveTo(w*.66,42);context.lineTo(w*.66,h);context.stroke();
  }
  private drawFunnel(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    const finite=values.filter(Number.isFinite),max=Math.max(1,...finite);for(let i=0;i<finite.length;i++){const bw=finite[i]/max*(w-80)*progress;const y=42+i*(h-52)/Math.max(1,finite.length);context.fillStyle=colors[i%colors.length];context.fillRect((w-bw)/2,y,bw,Math.max(12,(h-52)/Math.max(1,finite.length)-6));if((this.settings.chart.showLabels.value || this.settings.chart.dataLabelEnabled?.value)){context.fillStyle="#26384a";context.textAlign="center";context.fillText(categories[i]+" - "+this.format(finite[i]),w/2,y+12);}}
  }
  private drawWaterfall(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    let sum=0;const slot=(w-70)/Math.max(1,values.length);for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const next=sum+values[i];const top=Math.max(next,sum),bottom=Math.min(next,sum);context.fillStyle=values[i]>=0?"#2a9d8f":"#e76f51";const bh=Math.max(2,Math.abs(next-sum)/(Math.max(1,Math.abs(top)+Math.abs(bottom)))*(h-76)*progress);context.fillRect(50+i*slot+(slot-22)/2,h-38-bh,22,bh);context.strokeStyle="#94a3b8";context.beginPath();context.moveTo(50+i*slot,h-38-bh);context.lineTo(50+(i+1)*slot,h-38-bh);context.stroke();sum=next;}
  }
  private drawPareto(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    const pairs=values.map((v,i)=>({v,i})).filter(p=>Number.isFinite(p.v)).sort((a,b)=>b.v-a.v);const max=Math.max(1,...pairs.map(p=>p.v)),total=pairs.reduce((s,p)=>s+p.v,0);const slot=(w-70)/Math.max(1,pairs.length);context.beginPath();let cumulative=0;
    for(let i=0;i<pairs.length;i++){const p=pairs[i],bh=p.v/max*(h-76)*progress;context.fillStyle=colors[i%colors.length];context.fillRect(50+i*slot+(slot-24)/2,h-38-bh,24,bh);cumulative+=p.v;const x=50+i*slot+slot/2,y=h-38-cumulative/Math.max(1,total)*(h-76)*progress;if(i===0)context.moveTo(x,y);else context.lineTo(x,y);}context.strokeStyle="#e5b72f";context.lineWidth=2;context.stroke();if(this.settings.chart.reference80?.value){const y=h-38-.8*(h-76);context.setLineDash([6,4]);context.strokeStyle="#e76f51";context.beginPath();context.moveTo(50,y);context.lineTo(w-20,y);context.stroke();context.setLineDash([]);}
  }
  private drawPie(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[],donut:boolean):void {
    const total=values.reduce((s,v)=>s+(Number.isFinite(v)&&v>0?v:0),0);let angle=-Math.PI/2;const cx=w/2,cy=h/2,r=Math.min(w,h)*.34;
    const holeSize=donut?Math.max(0,Math.min(80,this.settings.chart.holeSize?.value||58))/100:0;
    const explode=Math.max(0,Math.min(20,this.settings.chart.explode?.value||0));
    for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i])||values[i]<=0)continue;const next=angle+values[i]/Math.max(1,total)*Math.PI*2;const mid=(angle+next)/2;const ox=Math.cos(mid)*explode,oy=Math.sin(mid)*explode;context.beginPath();context.moveTo(cx+ox,cy+oy);context.arc(cx+ox,cy+oy,r*progress,angle,next);context.closePath();context.fillStyle=colors[i%colors.length];context.fill();angle=next;}if(donut){context.beginPath();context.arc(cx,cy,r*(Math.max(.3,Math.min(.8,holeSize||.58))),0,Math.PI*2);context.fillStyle="#fff";context.fill();context.fillStyle="#26384a";context.textAlign="center";context.fillStyle=this.settings.chart.dataLabelColor?.value.value||context.fillStyle;context.font=(this.settings.chart.dataLabelBold?.value?"700 ":"")+ (this.settings.chart.dataLabelItalic?.value?"italic ":"")+(this.settings.chart.dataLabelSize?.value||11)+"px "+(this.settings.chart.fontFamily?.value.value||"Segoe UI");context.fillText(this.format(total),cx,cy);}
  }
  private drawHistogram(context:CanvasRenderingContext2D,w:number,h:number,values:number[],progress:number,colors:string[]):void {
    const finite=values.filter(Number.isFinite);if(!finite.length)return;const min=Math.min(...finite),max=Math.max(...finite),bins=Math.max(1,Math.min(100,this.settings.chart.binCount?.value||10));const counts=new Array(bins).fill(0);
    for(const v of finite){const bin=min===max?0:Math.min(bins-1,Math.floor((v-min)/(max-min)*bins));counts[bin]++;}const peak=this.settings.chart.relativeFrequency?.value?finite.length*Math.max(1,...counts):Math.max(1,...counts);const slot=(w-70)/bins;for(let i=0;i<bins;i++){const quantity=this.settings.chart.relativeFrequency?.value?counts[i]/Math.max(1,finite.length):counts[i]/peak;const bh=quantity*(h-76)*progress;context.fillStyle=colors[i%colors.length];context.fillRect(50+i*slot,h-38-bh,Math.max(1,slot*.8),bh);}
  }
  private drawTreemap(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    let x=12,y=44;for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const bw=Math.max(36,(w-24)*(values[i]/Math.max(1,...values))*progress);const bh=Math.max(36,(h-64)*(values[i]/Math.max(1,...values))*progress);context.fillStyle=colors[i%colors.length];context.fillRect(x,y,Math.min(w-x-12,bw),Math.min(h-y-12,bh));context.fillStyle="#fff";context.fillText(categories[i]||"",x+6,y+18);x+=bw+6;if(x>w-80){x=12;y+=bh+6;if(y>h-50)y=44;}}
  }
  private drawGauge(context:CanvasRenderingContext2D,w:number,h:number,values:number[],target:number,progress:number,colors:string[]):void {
    const cx=w/2,cy=h*.72,r=Math.min(w,h*.8)*.36,value=(values[0]||0)*progress;const minimum=this.settings.chart.minimum?.value||0;const maximum=Math.max(minimum+1,this.settings.chart.maximum?.value||100);const ratio=Math.max(0,Math.min(1,(value-minimum)/(maximum-minimum)));context.lineWidth=14;context.strokeStyle="#dbe5ed";context.beginPath();context.arc(cx,cy,r,Math.PI,Math.PI*2);context.stroke();context.strokeStyle=colors[0];context.beginPath();context.arc(cx,cy,r,Math.PI,Math.PI*(1+ratio));context.stroke();context.textAlign="center";context.fillStyle="#26384a";context.fillStyle=this.settings.chart.dataLabelColor?.value.value||context.fillStyle;context.font=(this.settings.chart.dataLabelBold?.value?"700 ":"")+ (this.settings.chart.dataLabelItalic?.value?"italic ":"")+(this.settings.chart.dataLabelSize?.value||11)+"px "+(this.settings.chart.fontFamily?.value.value||"Segoe UI");context.fillText(this.format(value),cx,cy);
  }
  private drawBullet(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],target:number,progress:number,colors:string[]):void {
    const value=values[0]||0,max=Math.max(1,Math.abs(value),Number.isFinite(target)?Math.abs(target):1);context.fillStyle="#dbe5ed";context.fillRect(50,h/2-24,w-100,48);context.fillStyle=colors[0];context.fillRect(50,h/2-8,(w-100)*Math.abs(value)/max*progress,16);context.strokeStyle="#26384a";context.beginPath();context.moveTo(50+(w-100)*Math.abs(target)/max,h/2-28);context.lineTo(50+(w-100)*Math.abs(target)/max,h/2+28);context.stroke();
  }
  private drawGeographic(context:CanvasRenderingContext2D,w:number,h:number,lat:number[],lon:number[],values:number[],progress:number,colors:string[]):void {
    context.strokeStyle="#b8c7d5";for(let i=1;i<8;i++){context.beginPath();context.moveTo(i*w/8,0);context.lineTo(i*w/8,h);context.stroke();context.beginPath();context.moveTo(0,i*h/8);context.lineTo(w,i*h/8);context.stroke();}
    for(let i=0;i<lat.length;i++){if(!Number.isFinite(lat[i])||!Number.isFinite(lon[i]))continue;const x=(lon[i]+180)/360*w,y=(90-lat[i])/180*h,r=Math.max(4,Math.min(20,Math.sqrt(Math.max(0,values[i]||0))*2*progress));context.beginPath();context.arc(x,y,r,0,Math.PI*2);context.fillStyle=colors[i%colors.length];context.globalAlpha=.72;context.fill();context.globalAlpha=1;}
  }
  private drawRanking(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    const bottom=this.settings.chart.bottomN?.value||false;
    const pairs=values.map((v,i)=>({v,i})).filter(p=>Number.isFinite(p.v)).sort((a,b)=>bottom?a.v-b.v:b.v-a.v).slice(0,this.settings.chart.topN?.value||10),max=Math.max(1,...pairs.map(p=>Math.abs(p.v)));for(let i=0;i<pairs.length;i++){const y=42+i*(h-52)/Math.max(1,pairs.length),bw=Math.abs(pairs[i].v)/max*(w-150)*progress;context.fillStyle=colors[i%colors.length];context.fillRect(130,y,bw,18);context.textAlign="right";context.fillStyle="#26384a";context.fillText(categories[pairs[i].i]||"",120,y+13);}
  }
  private drawRadar(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    if(!values.length)return;const cx=w/2,cy=h/2,r=Math.max(30,Math.min(w,h)*.34),max=Math.max(1,...values),points=values.map((v,i)=>{const angle=-Math.PI/2+i*Math.PI*2/values.length,rr=r*Math.abs(v)/max*progress;return [cx+Math.cos(angle)*rr,cy+Math.sin(angle)*rr] as [number,number];});context.beginPath();points.forEach((p,i)=>i?context.lineTo(p[0],p[1]):context.moveTo(p[0],p[1]));context.closePath();if(this.settings.chart.radarFill?.value){context.globalAlpha=.45;context.fillStyle=colors[0];context.fill();context.globalAlpha=1;}context.strokeStyle=colors[0];context.stroke();
  }

  private onClick=(event:MouseEvent):void=>{
    if(!this.category||this.categories.length===0)return;
    const rect=this.canvas.getBoundingClientRect();
    const pos=Math.max(0,Math.min(this.categories.length-1,Math.floor(((event.clientX-rect.left)/(rect.width||1))*this.categories.length)));
    const id=this.host.createSelectionIdBuilder().withCategory(this.category,pos).createSelectionId();
    const multi=event.ctrlKey||event.metaKey;
    if(multi&&this.selected.has(pos))this.selected.delete(pos);
    else if(multi)this.selected.add(pos);
    else if(this.selected.size===1&&this.selected.has(pos)){this.selected.clear();this.selection.clear();return;}
    else{this.selected.clear();this.selected.add(pos);}
    this.selection.select(id,multi);
  };

  private onKeyDown=(event:KeyboardEvent):void=>{
    if(!["Enter"," "].includes(event.key)||!this.category)return;
    event.preventDefault();
    const pos=this.selected.size?Array.from(this.selected)[0]:0;
    this.selected.clear();this.selected.add(pos);
    this.selection.select(this.host.createSelectionIdBuilder().withCategory(this.category,pos).createSelectionId(),false);
  };

  public getFormattingModel():powerbi.visuals.FormattingModel{return this.fmt.buildFormattingModel(this.settings);}
  public destroy():void{if(this.raf)cancelAnimationFrame(this.raf);this.canvas.removeEventListener("click",this.onClick);this.canvas.removeEventListener("keydown",this.onKeyDown);}
}
