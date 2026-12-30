#include <stdio.h>
#include <stdlib.h>
#include <math.h>
/* sombra propia por vértice: nv nt | v[3] n[3] | tri ; rayos hasta 9 mm */
int main(int c,char**a){FILE*f=fopen(a[1],"rb");int nv,nt;fread(&nv,4,1,f);fread(&nt,4,1,f);float*v=malloc(nv*12),*n=malloc(nv*12);int*t=malloc(nt*12);fread(v,12,nv,f);fread(n,12,nv,f);fread(t,12,nt,f);
float*B=malloc(nt*16);for(int i=0;i<nt;i++){float*p=v+3*t[i*3],*q=v+3*t[i*3+1],*r=v+3*t[i*3+2];float m[3];for(int k=0;k<3;k++)m[k]=(p[k]+q[k]+r[k])/3;float d=0;for(int j=0;j<3;j++){float*w=v+3*t[i*3+j],e=0;for(int k=0;k<3;k++)e+=(w[k]-m[k])*(w[k]-m[k]);if(e>d)d=e;}B[i*4]=m[0];B[i*4+1]=m[1];B[i*4+2]=m[2];B[i*4+3]=sqrtf(d);}
int*L=malloc(nt*4);for(int i=0;i<nv;i++){float o[3],*N=n+3*i;for(int k=0;k<3;k++)o[k]=v[3*i+k]+N[k]*.12f;int m=0;for(int j=0;j<nt;j++){float x=B[j*4]-o[0],y=B[j*4+1]-o[1],z=B[j*4+2]-o[2],r=B[j*4+3]+9;if(x*x+y*y+z*z<r*r)L[m++]=j;}
float s=0,W=0;for(int q=0;q<72;q++){float z=1-2*(q+.5f)/72,r=sqrtf(1-z*z),p=q*2.39996323f,d[3]={r*cosf(p),r*sinf(p),z};float dn=d[0]*N[0]+d[1]*N[1]+d[2]*N[2];if(dn<=.05f)continue;float best=9;for(int k=0;k<m;k++){int*T=t+3*L[k];float*A=v+3*T[0],*b=v+3*T[1],*C=v+3*T[2];float e1[3],e2[3],h[3],S[3],Q[3];for(int g=0;g<3;g++){e1[g]=b[g]-A[g];e2[g]=C[g]-A[g];S[g]=o[g]-A[g];}h[0]=d[1]*e2[2]-d[2]*e2[1];h[1]=d[2]*e2[0]-d[0]*e2[2];h[2]=d[0]*e2[1]-d[1]*e2[0];float D=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(fabsf(D)<1e-9f)continue;D=1/D;float u=D*(S[0]*h[0]+S[1]*h[1]+S[2]*h[2]);if(u<0||u>1)continue;Q[0]=S[1]*e1[2]-S[2]*e1[1];Q[1]=S[2]*e1[0]-S[0]*e1[2];Q[2]=S[0]*e1[1]-S[1]*e1[0];float w=D*(d[0]*Q[0]+d[1]*Q[1]+d[2]*Q[2]);if(w<0||u+w>1)continue;float l=D*(e2[0]*Q[0]+e2[1]*Q[1]+e2[2]*Q[2]);if(l>1e-3f&&l<best)best=l;}s+=dn*(best/9);W+=dn;}
float r=s/W;fwrite(&r,4,1,stdout);}return 0;}
