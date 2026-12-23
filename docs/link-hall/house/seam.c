import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
// 빛 지도 경계 정리: 면 조각마다 '자기 안쪽 점'의 빛만으로 가장자리와 바깥 여백을 다시 채운다
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef float F;
static F ed(F ax,F ay,F bx,F by,F px,F py){return (bx-ax)*(py-ay)-(by-ay)*(px-ax);}
void raster(int R,int n,const F*uv,const int*id,int*in,int*ed_){
  for(int t=0;t<n;t++){ const F*u=uv+t*6; F x[3],y[3]; for(int k=0;k<3;k++){x[k]=u[k*2]*R-.5f;y[k]=u[k*2+1]*R-.5f;}
    F a=ed(x[0],y[0],x[1],y[1],x[2],y[2]); if(a<0){F q=x[1];x[1]=x[2];x[2]=q;q=y[1];y[1]=y[2];y[2]=q;a=-a;}
    int x0=floorf(fminf(x[0],fminf(x[1],x[2]))-1),x1=ceilf(fmaxf(x[0],fmaxf(x[1],x[2]))+1),y0=floorf(fminf(y[0],fminf(y[1],y[2]))-1),y1=ceilf(fmaxf(y[0],fmaxf(y[1],y[2]))+1);
    if(x0<0)x0=0;if(y0<0)y0=0;if(x1>R-1)x1=R-1;if(y1>R-1)y1=R-1; F l[3]; for(int k=0;k<3;k++){int j=(k+1)%3;l[k]=hypotf(x[j]-x[k],y[j]-y[k])+1e-9f;}
    for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){ F m=1e9; for(int k=0;k<3;k++){int q=(k+1)%3;F d=ed(x[k],y[k],x[q],y[q],i,j)/l[k]; if(d<m)m=d;}
      long p=(long)j*R+i; if(a>1e-6f&&m>=0)in[p]=id[t]; else if(m>-1.05f&&!ed_[p])ed_[p]=id[t]; } } }
// raw: 잡음 있는 원본, dn: 다듬은 것(고쳐 쓴다)
void fix(int R,const int*in,const int*ed_,const F*raw,F*dn,int*cnt){
  long N=(long)R*R; unsigned char*st=calloc(N,1); F*o=malloc(N*12); memcpy(o,dn,N*12);
  for(int j=0;j<R;j++)for(int i=0;i<R;i++){ long p=(long)j*R+i; int q=in[p]; if(!q)continue; int c=0; if(i&&in[p-1]==q)c++; if(i<R-1&&in[p+1]==q)c++; if(j&&in[p-R]==q)c++; if(j<R-1&&in[p+R]==q)c++; st[p]=c==4?2:1; }
  for(int j=0;j<R;j++)for(int i=0;i<R;i++){ long p=(long)j*R+i; if(st[p]==2)continue; int q=in[p]?in[p]:ed_[p]; if(!q)continue;
    F s[3]={0},w=0; int rr=3; for(int pass=0;pass<2&&w==0;pass++){ rr=pass?11:3; for(int b=-rr;b<=rr;b++)for(int a=-rr;a<=rr;a++){int x=i+a,y=j+b; if(x<0||y<0||x>=R||y>=R)continue; long k=(long)y*R+x; if(in[k]!=q)continue; if(!pass&&st[k]!=2)continue; F g=expf(-(a*a+b*b)/(pass?45.f:1.6f)); const F*v=pass?raw+k*3:dn+k*3; for(int c=0;c<3;c++)s[c]+=v[c]*g; w+=g;} }
    if(w>0){ for(int c=0;c<3;c++)o[p*3+c]=s[c]/w; cnt[st[p]]++; if(rr==11)cnt[2]++; if(!st[p])st[p]=3; } }
  for(int it=0;it<4;it++){ unsigned char*s2=malloc(N); memcpy(s2,st,N); for(int j=1;j<R-1;j++)for(int i=1;i<R-1;i++){ long p=(long)j*R+i; if(st[p])continue; F s[3]={0};int w=0; for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){long k=p+b*R+a; if(st[k]){for(int c=0;c<3;c++)s[c]+=o[k*3+c];w++;}} if(w){for(int c=0;c<3;c++)o[p*3+c]=s[c]/w;s2[p]=4;} } memcpy(st,s2,N); free(s2); }
  memcpy(dn,o,N*12); free(o); free(st); }
