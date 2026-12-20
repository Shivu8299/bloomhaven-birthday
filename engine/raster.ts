// AssemblyScript. Depth-buffered fallback for browsers with disabled WebGL.
// A frame and a floating-point depth buffer share linear memory with mesh blocks.
let width:i32=0, height:i32=0, buffer:usize=0, depths:usize=0
let eyeX:f32=0,eyeY:f32=0,eyeZ:f32=0, s:f32=0,c:f32=0,sp:f32=0,cp:f32=0,focus:f32=0
let fogR:f32=0,fogG:f32=0,fogB:f32=0,night:f32=1
const NEAR:f32=0.072
export function begin(ptr:usize,w:i32,h:i32,x:f32,y:f32,z:f32,sy:f32,cy:f32,pit:f32,pc:f32,f:f32,r:f32,g:f32,b:f32,n:f32):void {
 width=w; height=h; buffer=ptr; depths=ptr+4*w*h; eyeX=x;eyeY=y;eyeZ=z;s=sy;c=cy;sp=pit;cp=pc;focus=f;fogR=r;fogG=g;fogB=b;night=n
 memory.fill(ptr,0,w*h*8)
}
@inline function get(p:usize,i:i32):f32{return load<f32>(p+4*i)}
@inline function put(p:usize,i:i32,v:f32):void{store<f32>(p+4*i,v)}
@inline function clamp8(v:f32):i32{return <i32>min<f32>(255,max<f32>(0,v))}
function render(a:usize,b:usize,d:usize,map:usize,tw:i32,th:i32):void{
 let ax=get(a,0),ay=get(a,1),bx=get(b,0),by=get(b,1),cx=get(d,0),cy=get(d,1)
 let x0=max(0,<i32>Mathf.floor(min(ax,min(bx,cx)))),x1=min(width-1,<i32>Mathf.ceil(max(ax,max(bx,cx))))
 let y0=max(0,<i32>Mathf.floor(min(ay,min(by,cy)))),y1=min(height-1,<i32>Mathf.ceil(max(ay,max(by,cy))))
 if(x0>x1||y0>y1)return
 let den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
 if(abs(den)<0.042)return
 let inv:f32=1/den, da=(by-cy)*inv, db=(cy-ay)*inv, ea=(cx-bx)*inv,eb=(ax-cx)*inv
 let az=get(a,2),bz=get(b,2),cz=get(d,2), eps:f32=-0.00008
 let at=get(a,6)*az,bt=get(b,6)*bz,ct=get(d,6)*cz,au=get(a,7)*az,bu=get(b,7)*bz,cu=get(d,7)*cz
 for(let y=y0;y<=y1;++y){
   let u=(<f32>x0+0.5-cx)*da+(<f32>y+0.5-cy)*ea,v=(<f32>x0+0.5-cx)*db+(<f32>y+0.5-cy)*eb
   let found=false
   for(let x=x0;x<=x1;++x){
     let l=u,m=v,o:f32=1-u-v;u+=da;v+=db
     if(l<eps||m<eps||o<eps){if(found)break;continue}
     found=true
     let zz=l*az+m*bz+o*cz
     let off:usize=(y*width+x)*4
     if(zz<=load<f32>(depths+off))continue
     let r=l*get(a,3)+m*get(b,3)+o*get(d,3),g=l*get(a,4)+m*get(b,4)+o*get(d,4),bl=l*get(a,5)+m*get(b,5)+o*get(d,5)
     if(map!=0){
       let uu=(l*at+m*bt+o*ct)/zz,vv=(l*au+m*bu+o*cu)/zz
       let px=(<i32>Mathf.floor(uu*<f32>tw))&(tw-1),py=(<i32>Mathf.floor(vv*<f32>th))&(th-1)
       let tex=load<u32>(map+4*(py*tw+px))
       if((tex>>24)<110)continue
       r*=<f32>(tex&255)/255;g*=<f32>((tex>>8)&255)/255;bl*=<f32>((tex>>16)&255)/255
     }
     let mist=max<f32>(0,min<f32>(0.98,(1/zz-12)*0.0098))
     r=r*night*(1-mist)+fogR*mist;g=g*night*(1-mist)+fogG*mist;bl=bl*night*(1-mist)+fogB*mist
     store<f32>(depths+off,zz)
     store<i32>(buffer+off,(255<<24)|(clamp8(bl*255)<<16)|(clamp8(g*255)<<8)|clamp8(r*255))
   }
 }
}
function project(p:usize):void{
 let iz:f32=1/get(p,2)
 put(p,0,<f32>width*0.5+get(p,0)*focus*iz)
 put(p,1,<f32>height*0.5-get(p,1)*focus*iz)
 put(p,2,iz)
}
export function draw(ptr:usize,count:i32,tex:usize,tw:i32,th:i32):void{
 const tmp:usize=32768, out:usize=33000
 for(let k=0;k<count;k+=3){
  let mask:i32=31,behind=false
  for(let i=0;i<3;++i){
    let p=ptr+32*(i+k),q=tmp+32*i,x=get(p,0)-eyeX,y=get(p,1)-eyeY,z=get(p,2)-eyeZ
    let xx=c*x+s*z,zz=s*x-c*z,yy=cp*y-sp*zz,dep=cp*zz+sp*y
    put(q,0,xx);put(q,1,yy);put(q,2,dep);memory.copy(q+12,p+12,20)
    let limX=dep*<f32>width*0.5,limY=dep*<f32>height*0.5
    let m:i32=0
    if(dep<NEAR){m|=1;behind=true}
    if(xx*focus< -limX)m|=2
    if(xx*focus>limX)m|=4
    if(yy*focus< -limY)m|=8
    if(yy*focus>limY)m|=16
    mask&=m
  }
  if(mask!=0)continue
  if(!behind){
   project(tmp);project(tmp+32);project(tmp+64);render(tmp,tmp+32,tmp+64,tex,tw,th)
  }else{
   let cnt=0
   for(let i=0;i<3;++i){
    let a=tmp+32*i,b=tmp+32*((i+1)%3),za=get(a,2),zb=get(b,2)
    if(za>=NEAR){memory.copy(out+32*cnt,a,32);cnt++}
    if((za>=NEAR)!=(zb>=NEAR)){
     let t=(NEAR-za)/(zb-za)
     for(let j=0;j<8;j++)put(out+32*cnt,j,get(a,j)+t*(get(b,j)-get(a,j)))
     cnt++
    }
   }
   for(let i=0;i<cnt;i++)project(out+32*i)
   for(let i=2;i<cnt;i++)render(out,out+32*(i-1),out+32*i,tex,tw,th)
  }
 }
}
