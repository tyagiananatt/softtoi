

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "../context/ToastContext";
import api from "../utils/api";

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Nunito:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700&display=swap');

:root{
  --pink:#ed5b82;
  --pink-dark:#d94870;
  --pink-soft:#fff0f3;
  --pink-line:#f4b8c8;
  --cream:#fff9f5;
  --paper:#fffdfb;
  --brown:#4b2c28;
  --text:#624943;
  --muted:#9a8984;
  --green:#55aa73;
  --yellow:#f5a51a;
}

*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{
  background:#fff8f4;
  color:var(--brown);
  font-family:"Nunito",sans-serif;
  overflow-x:hidden;
}
button,input{font:inherit}
button{cursor:pointer}
a{text-decoration:none;color:inherit}

.page{
  width:100%;
  max-width:832px;
  margin:0 auto;
  background:#fff8f4;
  min-height:100vh;
}

/* ---------------- HEADER ---------------- */

.header{
  height:112px;
  background:#fff9f5;
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:0 34px;
  position:relative;
  z-index:5;
  border-bottom:1px solid #f7e9e3;
}

.menu-btn,.cart-btn{
  width:58px;
  height:58px;
  border:0;
  border-radius:50%;
  background:#fff1eb;
  display:flex;
  align-items:center;
  justify-content:center;
  color:var(--brown);
  box-shadow:none;
}

.menu-icon{
  width:25px;
  display:flex;
  flex-direction:column;
  gap:6px;
}
.menu-icon i{
  display:block;
  height:2px;
  background:#5b3931;
  border-radius:2px;
}

.logo{
  position:absolute;
  left:50%;
  transform:translateX(-50%);
  text-align:center;
  top:16px;
}
.logo-name{
  font-family:"DM Serif Display",serif;
  font-style:italic;
  font-size:53px;
  line-height:.9;
  color:#e86687;
  letter-spacing:-2px;
}
.logo-sub{
  margin-top:8px;
  font-size:11px;
  letter-spacing:1.2px;
  color:#9b7770;
  font-weight:800;
}
.logo-sub span{color:#ed6c8b}

.cart-btn{
  position:relative;
  background:#fffaf7;
  font-size:28px;
}
.cart-count{
  position:absolute;
  top:-4px;
  right:-3px;
  width:27px;
  height:27px;
  border-radius:50%;
  background:var(--pink);
  color:#fff;
  font-size:13px;
  font-weight:800;
  display:flex;
  align-items:center;
  justify-content:center;
  border:3px solid #fff;
}

/* ---------------- HERO ---------------- */

.hero{
  position:relative;
  height:260px;
  overflow:hidden;
  background:#fff8f3;
  border-radius: 24px;
  margin: 16px;
}


.hero-image{
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  object-fit:cover;
  object-position:right center;
  z-index:0;
}


.hero-content{
  position:relative;
  z-index:2;
  width:50%;
}

.hero h1{
  font-family:"DM Serif Display",serif;
  font-size:49px;
  line-height:1.04;
  letter-spacing:-1.3px;
  color:#4b2a25;
}
.hero h1 .pink{color:var(--pink)}
.hero h1 .heart{
  color:var(--pink);
  font-family:"Nunito",sans-serif;
  font-weight:400;
}

.hero-sub{
  margin-top:28px;
  color:#765d56;
  font-size:17px;
  line-height:1.65;
  max-width:365px;
}

.stitched-label{
  margin-top:23px;
  display:inline-flex;
  align-items:center;
  gap:10px;
  min-height:43px;
  padding:8px 18px;
  border:1.5px dashed #efa6b9;
  border-radius:12px;
  background:rgba(255,252,249,.9);
  color:#755149;
  font-family:"Playfair Display",serif;
  font-size:16px;
  box-shadow:none;
}
.stitched-label .button{
  width:25px;
  height:25px;
  border-radius:50%;
  background:#c79b7b;
  color:white;
  display:flex;
  align-items:center;
  justify-content:center;
  font-size:12px;
}

.thread{
  position:absolute;
  z-index:2;
  left:-18px;
  bottom:12px;
  width:410px;
  height:75px;
  border-bottom:2px dashed #f28ca8;
  border-radius:0 0 50% 50%;
  transform:rotate(-4deg);
}
.thread:before{
  content:"♡";
  position:absolute;
  left:76px;
  top:-22px;
  font-size:30px;
  color:#f28ca8;
  transform:rotate(8deg);
}

/* ---------------- CUSTOM FORM ---------------- */

.custom-section{
  position:relative;
  padding:40px 20px 30px;
  background:transparent;
  border:none;
  box-shadow:none;
  z-index:3;
}

.custom-layout{
  display:grid;
  grid-template-columns:minmax(0,1.58fr) minmax(220px,.82fr);
  gap:24px;
  align-items:stretch;
}

.section-title{
  font-family:"DM Serif Display",serif;
  font-size:26px;
  line-height:1.1;
  color:#4c2c27;
}
.section-title:after{
  content:"";
  display:block;
  width:106px;
  height:3px;
  border-radius:5px;
  margin-top:7px;
  background:#ef7896;
}
.section-copy{
  margin-top:10px;
  color:#806861;
  font-size:15px;
  line-height:1.45;
}

.order-form{
  margin-top:20px;
  display:flex;
  flex-direction:column;
  gap:10px;
}

.field{
  min-height:68px;
  border:1px solid #f1d3cd;
  background:rgba(255,255,255,.92);
  border-radius:17px;
  padding:9px 13px;
  display:flex;
  align-items:center;
  gap:13px;
  box-shadow:none;
  transition:.2s;
}
.field:focus-within{
  border-color:#efa2b7;
  box-shadow:0 0 0 4px rgba(239,122,150,.08);
}
.field-icon{
  width:40px;
  height:40px;
  flex:0 0 40px;
  border-radius:11px;
  background:#fff5f3;
  border:1px solid #f2d7d2;
  color:#ed698a;
  display:flex;
  align-items:center;
  justify-content:center;
}
.field-copy{
  width:100%;
}
.field-label{
  display:block;
  font-size:15px;
  font-weight:700;
  color:#5c403a;
}
.field input{
  width:100%;
  border:0;
  outline:0;
  background:transparent;
  color:#9a8b86;
  font-size:13px;
  margin-top:2px;
}
.field input::placeholder{color:#a79b96}

.submit{
  margin-top:4px;
  height:58px;
  border:0;
  border-radius:30px;
  background:linear-gradient(135deg,#ef6388,#e84f79);
  color:#fff;
  font-family:"Playfair Display",serif;
  font-size:18px;
  box-shadow:0 4px 10px rgba(230,78,118,.12);
}
.submit:hover{filter:brightness(.98);transform:translateY(-1px)}
.submit:disabled { opacity: 0.7; cursor: not-allowed; }

.why-card{
  margin-top:9px;
  padding:24px 21px 20px;
  border:1.5px dashed #efc1af;
  border-radius:18px;
  background:#fffaf2;
  position:relative;
  box-shadow:none;
}
.why-card:before{
  content:"";
  position:absolute;
  width:14px;
  height:14px;
  border-radius:50%;
  background:#f4eee8;
  top:-7px;
  left:50%;
  box-shadow:0 1px 4px rgba(60,40,30,.08);
}
.why-title{
  text-align:center;
  font-family:"DM Serif Display",serif;
  font-size:19px;
  color:#4d3029;
  margin-bottom:16px;
}
.why-item{
  display:flex;
  align-items:center;
  gap:12px;
  padding:13px 0;
  border-top:1px solid #f1ded7;
}
.why-item:first-of-type{border-top:0}
.why-icon{
  width:38px;
  height:38px;
  border-radius:50%;
  display:flex;
  align-items:center;
  justify-content:center;
  color:#ed6c8b;
  flex:0 0 38px;
}
.why-text{
  font-size:14px;
  line-height:1.3;
  color:#5d433c;
  font-weight:700;
}
.why-text span{
  display:block;
  font-weight:500;
  color:#806f69;
}


/* ---------------- CUSTOM ORDER ARTWORK ---------------- */

.why-art-card{
  position:relative;
  align-self:stretch;
  min-height:100%;
  overflow:hidden;
  border-radius:19px;
  background:#fffaf2;
  display:flex;
  align-items:stretch;
  justify-content:center;
  isolation:isolate;
}

/* The artwork has a cream outer field. Matching the parent background,
   soft edge fading and multiply blending make it feel printed into the page
   rather than like a rectangular image dropped into a card. */
.why-art-card:before{
  content:"";
  position:absolute;
  inset:0;
  background:#fff9f2;
  z-index:-1;
}

.why-art-card img{
  display:block;
  width:100%;
  height:100%;
  object-fit:contain;
  object-position:center;
  mix-blend-mode:multiply;
  filter:saturate(.94) contrast(.99);
  transform:scale(1.01);
}

@media(max-width:700px){
  .page{max-width:100%}

  .hero{
    min-height:300px;
    padding:40px 20px 20px;
  }
  .hero-content{width:65%}
  .hero h1{font-size:28px}
  .hero-sub{font-size:12px;line-height:1.4}
  .stitched-label{font-size:11px;padding:6px 10px; min-height: auto;}
  .thread{display: none;}

  .custom-section{
    margin:0 12px;
    padding:20px 14px 18px;
    border-radius:18px;
  }
  .custom-layout{
    display:grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 12px;
  }
  
  .section-title{font-size:18px}
  .section-copy{font-size:11px}

  .field{min-height:50px;padding:6px 8px; gap: 8px;}
  .field-icon{width:30px;height:30px;flex-basis:30px}
  .field-icon .icon{width: 16px; height: 16px;}
  .field-label{font-size: 11px;}
  .field input{font-size: 10px;}
  .submit{height:44px;font-size:14px; margin-top: 8px;}

  .creations{padding:25px 14px 0}
  .section-head h2{font-size: 18px;}
  .creation-card{flex: 0 0 100px;}
  .creation-image{height: 100px;}
  .creation-name{font-size: 10px; min-height: 28px;}

  .testimonials{padding:25px 14px 0}
  .testimonial{flex-basis:260px; padding: 18px 16px 16px 50px; min-height: auto;}
  .avatar{width: 32px; height: 32px; font-size: 11px; left: 10px; top: 16px;}
  .review{font-size: 11px;}
  .customer{font-size: 11px; margin-top: 8px;}

  .bottom-cta{margin:20px 14px; padding: 12px; min-height: auto;}
  .heart-yarn{width:36px;height:36px;font-size:20px}
  .cta-title{font-size:14px}
  .cta-copy{font-size:10px}
  .chat{padding:0 12px;font-size:11px; height: 38px;}
}

@media(max-width:480px){
  .custom-layout{
    grid-template-columns: 1.5fr 1fr;
  }
}

/* ---------------- PREVIOUS CREATIONS ---------------- */

.creations{
  padding:40px 34px 0;
}

.section-head{
  display:flex;
  align-items:flex-end;
  justify-content:space-between;
  margin-bottom:18px;
}
.section-head h2{
  font-family:"DM Serif Display",serif;
  font-size:25px;
  color:#4c2c27;
}
.section-head h2 span{
  color:#ed6b8b;
  font-family:"Nunito",sans-serif;
  font-size:27px;
  margin-left:5px;
}
.see-all{
  color:#7d3e33;
  font-weight:700;
  font-size:14px;
  display:flex;
  align-items:center;
  gap:5px;
}
.see-all b{
  width:28px;
  height:28px;
  border:1px solid #f1a8ba;
  border-radius:50%;
  color:#ed6b8b;
  display:flex;
  align-items:center;
  justify-content:center;
}

.creation-track{
  display:flex;
  gap:13px;
  overflow-x:auto;
  scrollbar-width:none;
  padding:3px 0 13px;
  scroll-snap-type:x mandatory;
}
.creation-track::-webkit-scrollbar{display:none}

.creation-card{
  flex:0 0 135px;
  background:#fffaf7;
  border:1px solid #f3e1da;
  border-radius:18px;
  overflow:hidden;
  box-shadow:0 2px 8px rgba(80,50,42,.035);
  scroll-snap-align:start;
}
.creation-image{
  width:100%;
  height:137px;
  object-fit:cover;
  display:block;
}
.creation-info{
  padding:10px 10px 12px;
}
.creation-name{
  min-height:34px;
  font-size:12px;
  line-height:1.35;
  font-weight:800;
  color:#543a34;
}
.delivered{
  display:inline-flex;
  align-items:center;
  gap:4px;
  padding:4px 7px;
  border-radius:10px;
  margin-top:7px;
  background:#e9f8ed;
  color:#3b9a5a;
  font-size:9px;
  font-weight:800;
}
.stars{
  margin-top:6px;
  color:#f5a31a;
  letter-spacing:1px;
  font-size:13px;
}

/* ---------------- TESTIMONIALS ---------------- */

.testimonials{
  padding:30px 34px 0;
}
.testimonials .section-head{margin-bottom:15px}

.testimonial-marquee-outer{
  overflow:hidden;
  width:100%;
}
.testimonial-track{
  display:flex;
  gap:16px;
  width:max-content;
  padding: 4px 0 12px;
  animation:marquee 25s linear infinite;
}
.testimonial-track:hover{
  animation-play-state:paused;
}
@keyframes marquee {
  0% { transform: translateX(0); }
  100% { transform: translateX(calc(-50% - 8px)); }
}

.testimonial{
  flex:0 0 280px;
  position:relative;
  background:#fff;
  border:1.5px dashed #f6dbd8;
  border-radius:24px;
  padding:26px 24px;
  box-shadow:0 4px 16px rgba(85,50,42,.03);
  display:flex;
  flex-direction:column;
  transition:transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
}
.testimonial:hover {
  transform:translateY(-3px);
  box-shadow:0 12px 30px rgba(85,50,42,.06);
  border-color: #f1c3c9;
}
.testimonial .quote {
  color: #ed5b82;
  opacity: 0.12;
  position: absolute;
  top: 18px;
  right: 18px;
  width: 42px;
  height: 42px;
}
.testimonial .review {
  font-size: 13.5px;
  line-height: 1.6;
  color: #624943;
  margin: 0 0 16px 0;
  z-index: 1;
  position: relative;
  font-style: italic;
  font-weight: 500;
}
.testimonial .customer {
  font-size: 13px;
  font-weight: 800;
  color: #4b2c28;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
}
.testimonial .customer::before {
  content: "";
  display: block;
  width: 14px;
  height: 2px;
  background: #ed5b82;
  border-radius: 2px;
}

/* ---------------- BOTTOM CTA ---------------- */

.bottom-cta{
  margin:30px 32px 28px;
  min-height:92px;
  background:transparent;
  border:none;
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:15px 17px 15px 22px;
  position:relative;
  overflow:hidden;
}
.bottom-cta:before{
  display:none;
}
.cta-left{
  display:flex;
  align-items:center;
  gap:14px;
  position:relative;
  z-index:1;
}
.heart-yarn{
  width:52px;
  height:52px;
  border-radius:50%;
  background:#ef9aae;
  display:flex;
  align-items:center;
  justify-content:center;
  color:#fff;
  font-size:28px;
  box-shadow:none;
}
.cta-title{
  font-family:"DM Serif Display",serif;
  font-size:20px;
  color:#59342e;
}
.cta-copy{
  font-size:12px;
  color:#805f56;
  margin-top:2px;
}
.chat{
  height:49px;
  padding:0 19px;
  border-radius:25px;
  border:1px solid #efc3b6;
  background:#fffaf6;
  color:#69463e;
  font-weight:800;
  position:relative;
  z-index:1;
  white-space:nowrap;
}

/* ---------------- MOBILE ---------------- */

@media(max-width:700px){
  .page{max-width:100%}

  .hero{
    height: auto;
    margin: 0;
    border-radius: 0 0 24px 24px;
    padding: 0;
  }
  .hero-image{
    position: relative;
    width: 100%;
    height: auto;
    object-fit: contain;
    border-radius: 0 0 24px 24px;
    display: block;
  }
  .hero-content{width:58%}
  .hero h1{font-size:42px}
  .hero-sub{font-size:14px;line-height:1.55}
  .stitched-label{font-size:13px;padding:7px 13px}
  .thread{width:350px}

  .custom-section{
    margin:0 20px;
    padding:30px 22px 25px;
    border-radius:24px;
  }
  .section-title{font-size:24px}

  .creations{padding:35px 22px 0}
  .testimonials{padding:30px 22px 0}
  .bottom-cta{margin:28px 20px 25px}
}

@media(max-width:480px){

  .hero-content{width:62%}
  .hero h1{font-size:35px;letter-spacing:-.8px}
  .hero-sub{font-size:13px;max-width:245px}
  .stitched-label{font-size:11px;white-space:nowrap}
  .thread{width:290px;bottom:10px}

  .custom-section{
    margin:0 14px;
    padding:28px 16px 22px;
  }
  .field{min-height:68px;padding:9px 11px}
  .field-icon{width:38px;height:38px;flex-basis:38px}
  .submit{height:56px;font-size:17px}

  .creations{padding-left:16px;padding-right:16px}
  .testimonials{padding-left:16px;padding-right:16px}
  .testimonial{flex-basis:330px}

  .bottom-cta{
    margin-left:14px;
    margin-right:14px;
    padding-left:14px;
  }
  .heart-yarn{width:45px;height:45px;font-size:24px}
  .cta-title{font-size:17px}
  .cta-copy{font-size:10px}
  .chat{padding:0 13px;font-size:12px}
}

/* Premium inline SVG icons — no emoji glyphs */
.icon{
  width:21px;
  height:21px;
  display:block;
  stroke:currentColor;
  fill:none;
  stroke-width:1.8;
  stroke-linecap:round;
  stroke-linejoin:round;
}
.field-icon .icon{
  width:20px;
  height:20px;
}
.why-icon .icon{
  width:20px;
  height:20px;
}
.cart-icon{
  width:25px;
  height:25px;
  display:block;
  stroke:currentColor;
  fill:none;
  stroke-width:1.7;
  stroke-linecap:round;
  stroke-linejoin:round;
}
.quote-icon{
  width:30px;
  height:24px;
  display:block;
  stroke:#ef9aad;
  fill:none;
  stroke-width:1.7;
  stroke-linecap:round;
  stroke-linejoin:round;
}

/* ================= DESKTOP RESPONSIVE OVERRIDES ================= */

/* The original design was capped at a phone/tablet-width canvas.
   On desktop, let Softoi breathe without changing the mobile composition. */
@media (min-width: 701px){
  .page{
    max-width:1440px;
    margin:0 auto;
    min-height:100vh;
  }

  .hero{
    min-height:620px;
    padding:105px clamp(54px,7vw,120px) 55px;
  }

  .hero-content{
    width:min(47%,560px);
  }

  .hero h1{
    font-size:clamp(48px,4.4vw,68px);
    max-width:590px;
  }

  .hero-sub{
    font-size:18px;
    max-width:430px;
  }

  .stitched-label{
    font-size:16px;
  }

  .thread{
    width:520px;
    bottom:16px;
  }

  .custom-section{
    margin:-1px clamp(28px,4vw,64px) 0;
    padding:52px clamp(38px,5vw,72px) 42px;
    border-radius:30px;
  }

  .custom-layout{
    grid-template-columns:minmax(0,1.12fr) minmax(360px,.88fr);
    gap:42px;
  }

  .section-title{
    font-size:32px;
  }

  .section-copy{
    font-size:16px;
  }

  .order-form{
    max-width:720px;
  }

  .field{
    min-height:72px;
  }

  .why-art-card{
    min-height:100%;
  }

  .why-art-card img{
    object-fit:contain;
  }

  .creations{
    padding:52px clamp(38px,5vw,72px) 0;
  }

  .section-head h2{
    font-size:30px;
  }

  .creation-track{
    gap:18px;
  }

  .creation-card{
    flex:1 1 0;
    min-width:0;
    max-width:190px;
  }

  .creation-image{
    height:190px;
  }

  .creation-name{
    font-size:13px;
  }

  .testimonials{
    padding:52px clamp(38px,5vw,72px) 0;
  }

  .bottom-cta{
    margin:42px clamp(28px,4vw,64px) 34px;
    min-height:105px;
  }
}

/* Large desktop: keep the page elegant instead of letting elements stretch
   excessively across very wide monitors. */
@media (min-width:1200px){
  .hero{
    min-height:660px;
  }

  .custom-layout{
    grid-template-columns:minmax(0,1.18fr) minmax(410px,.82fr);
  }

  .creation-card{
    max-width:205px;
  }

  .creation-image{
    height:205px;
  }
}

/* ================= MOBILE REFERENCE LOCK =================
   These rules deliberately preserve the compact phone composition. */
@media (max-width:700px){
  .page{
    width:100%;
    max-width:100%;
  }

  .hero{
    width:100%;
  }

  .custom-section{
    width:auto;
  }

  .custom-layout{
    display:block;
  }

  .why-art-card{
    width:100%;
    min-height:250px;
    margin-top:20px;
  }

  .creation-track,
  .testimonial-track{
    overflow-x:auto;
    display:flex;
  }

  .creation-card{
    flex:0 0 100px;
    min-width:100px;
  }

  .creation-image{
    height:100px;
  }

  .testimonial{
    flex:0 0 330px;
    width:auto;
  }

  .bottom-cta{
    width:auto;
  }
}


/* ================= FINAL PHONE LAYOUT ================= */

.field-hint{
  display:block;
  margin-top:3px;
  color:#9a8984;
  font-size:13px;
  line-height:1.25;
  font-weight:500;
}

.prompt-field{
  cursor:default;
}

.prompt-field .field-copy{
  min-width:0;
}

@media(max-width:700px){
  /* Short, landscape-feeling hero: the tulip stays on the right while
     the copy remains vertically centered on the left. */
  .hero{
    min-height:300px !important;
    height:300px;
    padding:34px 20px 22px !important;
  }

  .hero-image{
    object-fit:cover;
    object-position:72% center;
  }

  .hero:after{
    background:linear-gradient(90deg,
      rgba(255,248,243,.99) 0%,
      rgba(255,248,243,.95) 35%,
      rgba(255,248,243,.66) 56%,
      rgba(255,248,243,.12) 82%,
      rgba(255,248,243,0) 100%);
  }

  .hero-content{
    width:62%;
    height:100%;
    display:flex;
    flex-direction:column;
    justify-content:center;
    padding-bottom:10px;
  }

  .hero h1{
    font-size:31px !important;
    line-height:1.02;
    letter-spacing:-.6px;
  }

  .hero-sub{
    display:none;
  }

  .stitched-label{
    margin-top:18px;
    font-size:10px;
    min-height:36px;
    padding:6px 10px;
    gap:7px;
    white-space:nowrap;
    align-self:flex-start;
  }

  .stitched-label .button{
    width:20px;
    height:20px;
    font-size:9px;
  }

  .thread{
    width:250px;
    height:58px;
    bottom:0;
    left:-25px;
  }

  /* Keep the form and the benefits card beside each other even on phone,
     matching the original visual relationship. */
  .custom-section{
    margin:0 10px !important;
    padding:22px 10px 18px !important;
    border-radius:21px;
  }

  .custom-layout{
    display:grid !important;
    grid-template-columns:minmax(0,1.58fr) minmax(112px,.82fr) !important;
    gap:9px !important;
    align-items:stretch;
  }

  .section-title{
    font-size:19px !important;
    line-height:1.08;
  }

  .section-title:after{
    width:80px;
    height:2px;
    margin-top:6px;
  }

  .section-copy{
    font-size:10px !important;
    line-height:1.35;
    margin-top:7px;
  }

  .order-form{
    margin-top:13px;
    gap:7px;
  }

  .field{
    min-height:55px;
    padding:7px 8px;
    gap:8px;
    border-radius:13px;
  }

  .field-icon{
    width:31px;
    height:31px;
    flex:0 0 31px;
    border-radius:9px;
  }

  .field-icon .icon{
    width:16px;
    height:16px;
  }

  .field-label{
    font-size:10px;
    line-height:1.15;
  }

  .field-hint{
    font-size:9px;
    line-height:1.2;
    white-space:normal;
  }

  .submit{
    height:47px;
    min-height:47px;
    font-size:13px;
    margin-top:4px;
  }

  .why-card{
    margin-top:0 !important;
    height:100%;
    min-height:100%;
    padding:16px 9px 12px !important;
    border-radius:16px;
  }

  .why-card:before{
    width:12px;
    height:12px;
    top:-6px;
  }

  .why-title{
    font-size:13px;
    line-height:1.15;
    margin-bottom:8px;
  }

  .why-item{
    gap:5px;
    padding:10px 0;
  }

  .why-icon{
    width:25px;
    height:25px;
    flex:0 0 25px;
  }

  .why-icon .icon{
    width:14px;
    height:14px;
  }

  .why-text{
    font-size:9px;
    line-height:1.2;
  }

  .why-text span{
    font-size:8.5px;
  }

  /* Expanded form becomes full-width so actual inputs remain usable. */
  .custom-layout:has(#expanded-form-section){
    grid-template-columns:1fr !important;
  }

  .custom-layout:has(#expanded-form-section) .why-card{
    margin-top:12px !important;
    min-height:210px;
  }

  .creations{
    padding:25px 12px 0 !important;
  }

  .section-head{
    margin-bottom:12px;
  }

  .section-head h2{
    font-size:19px;
  }

  .section-head h2 span{
    font-size:20px;
  }

  .creation-track{
    gap:9px;
  }

  .creation-card{
    flex:0 0 89px !important;
    min-width:89px;
    border-radius:14px;
  }

  .creation-image{
    height:89px !important;
  }

  .creation-info{
    padding:7px 7px 9px;
  }

  .creation-name{
    font-size:9px;
    min-height:26px;
  }

  .delivered{
    font-size:7px;
    padding:3px 5px;
    margin-top:5px;
  }

  .stars{
    font-size:9px;
    letter-spacing:.5px;
    margin-top:4px;
  }

  .testimonials{
    padding:25px 12px 0 !important;
  }

  .testimonial-track{
    gap:12px;
  }

  .testimonial{
    flex:0 0 calc(100vw - 48px) !important;
    width:calc(100vw - 48px);
    padding:20px;
    border-radius:19px;
  }

  .testimonial .quote {
    width: 32px;
    height: 32px;
    top: 14px;
    right: 14px;
  }

  .testimonial .review {
    font-size: 11.5px;
    line-height: 1.55;
  }

  .testimonial .customer {
    font-size: 11.5px;
    margin-top: 10px;
  }

  .bottom-cta{
    margin:23px 10px 20px !important;
    min-height:76px;
    padding:10px 10px 10px 13px;
    border-radius:19px;
  }

  .heart-yarn{
    width:39px;
    height:39px;
    font-size:20px;
  }

  .cta-left{
    gap:8px;
  }

  .cta-title{
    font-size:14px;
  }

  .cta-copy{
    font-size:9px;
  }

  .chat{
    height:37px;
    padding:0 10px;
    font-size:10px;
  }
}

@media(max-width:360px){
  .hero{
    min-height:285px !important;
    height:285px;
  }

  .hero h1{
    font-size:28px !important;
  }

  .custom-layout{
    grid-template-columns:minmax(0,1.52fr) minmax(104px,.78fr) !important;
    gap:7px !important;
  }

  .custom-section{
    margin-left:7px !important;
    margin-right:7px !important;
    padding-left:8px !important;
    padding-right:8px !important;
  }

  .why-title{
    font-size:12px;
  }

  .why-text{
    font-size:8.5px;
  }
}


/* =========================================================
   SOFTOI MOBILE — FINAL OVERRIDE
   This block is intentionally last so it overrides every
   previous mobile rule in this component.
   ========================================================= */

@media (max-width:700px){

  html, body{
    width:100%;
    max-width:100%;
    overflow-x:hidden;
  }

  .page{
    width:100%;
    max-width:100%;
    margin:0;
    overflow:hidden;
  }

  /* HERO: short landscape banner, artwork on right */
  .hero{
    width:100% !important;
    height:auto !important;
    min-height:auto !important;
    aspect-ratio: 16 / 9 !important;
    padding:0 !important;
    margin:0 !important;
    overflow:hidden !important;
    border-radius: 0 0 clamp(8px, 4vw, 24px) clamp(8px, 4vw, 24px) !important;
  }

  .hero-image{
    position:absolute !important;
    inset:0 !important;
    width:100% !important;
    height:100% !important;
    object-fit:cover !important;
    object-position:center !important;
  }

  .hero:after{
    display: none !important;
  }

  .hero-content{
    position:relative !important;
    z-index:3 !important;
    width:60% !important;
    height:100% !important;
    padding:0 0 0 19px !important;
    display:flex !important;
    flex-direction:column !important;
    justify-content:center !important;
    align-items:flex-start !important;
    text-shadow: 0 2px 10px rgba(255, 255, 255, 0.9), 0 0 20px rgba(255, 255, 255, 1) !important;
  }

  .hero h1{
    max-width:210px !important;
    margin:0 !important;
    font-size:30px !important;
    line-height:1.02 !important;
    letter-spacing:-.7px !important;
  }

  .hero-sub{
    display:none !important;
  }

  .stitched-label{
    margin-top:15px !important;
    height:35px !important;
    min-height:35px !important;
    padding:6px 9px !important;
    max-width:180px !important;
    font-size:9px !important;
    white-space:nowrap !important;
  }

  .thread{
    width:220px !important;
    height:52px !important;
    left:-25px !important;
    bottom:-8px !important;
    opacity:.4 !important;
  }

  /* CUSTOM ORDER: left content + right benefit card in one row */
  .custom-section{
    width:auto !important;
    margin:0 9px !important;
    padding:21px 8px 16px !important;
    border-radius:21px !important;
    box-shadow:none !important;
  }

  .custom-layout{
    width:100% !important;
    display:grid !important;
    grid-template-columns:minmax(0,1.62fr) minmax(108px,.78fr) !important;
    gap:8px !important;
    align-items:stretch !important;
  }

  .custom-layout > div:first-child{
    min-width:0 !important;
  }

  .section-title{
    margin:0 !important;
    font-size:19px !important;
    line-height:1.08 !important;
  }

  .section-copy{
    margin-top:7px !important;
    font-size:9.5px !important;
    line-height:1.35 !important;
  }

  .order-form{
    margin-top:12px !important;
    gap:7px !important;
  }

  /* IMPORTANT: these three are display-only prompts, not inputs */
  .prompt-field{
    display:flex !important;
    min-height:53px !important;
    height:auto !important;
    padding:7px !important;
    border-radius:13px !important;
    gap:7px !important;
    background:#fff !important;
  }

  .prompt-field .field-icon{
    width:30px !important;
    height:30px !important;
    flex:0 0 30px !important;
    border-radius:9px !important;
  }

  .prompt-field .field-icon .icon{
    width:15px !important;
    height:15px !important;
  }

  .prompt-field .field-copy{
    display:block !important;
    min-width:0 !important;
  }

  .prompt-field .field-label{
    display:block !important;
    font-size:10px !important;
    line-height:1.15 !important;
    font-weight:800 !important;
  }

  .prompt-field .field-hint{
    display:block !important;
    margin-top:3px !important;
    font-size:8.7px !important;
    line-height:1.2 !important;
    color:#9a8984 !important;
  }

  /* CTA */
  .order-form > .submit{
    width:100% !important;
    height:46px !important;
    min-height:46px !important;
    margin-top:3px !important;
    padding:0 5px !important;
    border-radius:24px !important;
    font-size:12px !important;
  }

  /* RIGHT BENEFIT PANEL */
  .why-card{
    margin:0 !important;
    height:100% !important;
    min-height:100% !important;
    padding:16px 7px 9px !important;
    border-radius:16px !important;
    background:#fffaf2 !important;
    box-shadow:none !important;
    border:1.5px dashed #efc1af !important;
  }

  .why-card:before{
    width:12px !important;
    height:12px !important;
    top:-6px !important;
  }

  .why-title{
    margin:0 0 6px !important;
    text-align:center !important;
    font-size:12px !important;
    line-height:1.15 !important;
    white-space:nowrap !important;
  }

  .why-item{
    display:flex !important;
    align-items:center !important;
    gap:4px !important;
    padding:9px 0 !important;
  }

  .why-icon{
    width:24px !important;
    height:24px !important;
    flex:0 0 24px !important;
  }

  .why-icon .icon{
    width:14px !important;
    height:14px !important;
  }

  .why-text{
    font-size:8.4px !important;
    line-height:1.15 !important;
  }

  .why-text span{
    display:block !important;
    font-size:7.8px !important;
  }

  /* Only AFTER CTA click does the real form become one column. */
  .custom-layout:has(#expanded-form-section){
    display:block !important;
  }

  .custom-layout:has(#expanded-form-section) .why-card{
    margin-top:12px !important;
    min-height:210px !important;
  }

  /* PREVIOUS CREATIONS */
  .creations{
    padding:24px 11px 0 !important;
  }

  .creation-track{
    display:flex !important;
    gap:9px !important;
    overflow-x:auto !important;
    scrollbar-width:none !important;
  }

  .creation-track::-webkit-scrollbar{
    display:none !important;
  }

  .creation-card{
    flex:0 0 89px !important;
    width:89px !important;
    min-width:89px !important;
    border-radius:14px !important;
  }

  .creation-image{
    width:100% !important;
    height:89px !important;
    object-fit:cover !important;
  }

  .creation-info{
    padding:7px 6px 8px !important;
  }

  .creation-name{
    font-size:8.5px !important;
    min-height:24px !important;
  }

  .delivered{
    font-size:6.5px !important;
    padding:3px 4px !important;
  }

  .stars{
    font-size:8px !important;
    margin-top:4px !important;
  }

  /* REVIEWS */
  .testimonials{
    padding:24px 11px 0 !important;
  }

  .testimonial-track{
    display:flex !important;
    gap:12px !important;
    overflow-x:auto !important;
    scrollbar-width:none !important;
  }

  .testimonial-track::-webkit-scrollbar{
    display:none !important;
  }

  .testimonial{
    flex:0 0 calc(100vw - 48px) !important;
    width:calc(100vw - 48px) !important;
    min-width:calc(100vw - 48px) !important;
    padding:20px !important;
    border-radius:19px !important;
  }

  .testimonial .quote {
    width:32px !important;
    height:32px !important;
    top:14px !important;
    right:14px !important;
  }

  .testimonial .review {
    margin:0 0 12px 0 !important;
    font-size:11.5px !important;
    line-height:1.55 !important;
  }

  .testimonial .customer {
    font-size:11.5px !important;
    margin-top:auto !important;
  }

  /* BOTTOM CTA */
  .bottom-cta{
    margin:22px 10px 20px !important;
    min-height:76px !important;
    padding:10px !important;
    border-radius:19px !important;
  }
}

@media (max-width:380px){
  .hero{
    height:250px !important;
    min-height:250px !important;
  }

  .hero-content{
    width:60% !important;
    padding-left:16px !important;
  }

  .hero h1{
    font-size:27px !important;
    max-width:190px !important;
  }

  .custom-section{
    margin-left:7px !important;
    margin-right:7px !important;
    padding-left:7px !important;
    padding-right:7px !important;
  }

  .custom-layout{
    grid-template-columns:minmax(0,1.58fr) minmax(103px,.76fr) !important;
    gap:7px !important;
  }

  .why-title{
    font-size:11px !important;
  }
}

`;

export default function SoftoiCustomOrder() {
  const { addToast } = useToast();
  
  const [previousCreations, setPreviousCreations] = useState([]);
  const [realReviews, setRealReviews] = useState([]);

  useEffect(() => {
    api.get('/previousCreations')
      .then(res => setPreviousCreations(res.data))
      .catch(err => console.error('Failed to load previous creations:', err));
      
    api.get('/reviews/recent')
      .then(res => setRealReviews(res.data))
      .catch(err => console.error('Failed to load reviews:', err));
  }, []);
  
  const [form, setForm] = useState({
    what: '',
    colors: '',
    when: '',
    customerName: '',
    email: '',
    phone: '',
    referenceImage: '',
    specialRequests: ''
  });
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const base64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve(ev.target.result);
        reader.readAsDataURL(file);
      });

      const response = await api.post('/upload', { 
        image: base64, 
        folder: 'softtoi/custom-requests' 
      });
      
      setForm({ ...form, referenceImage: response.data.url });
      addToast('Image uploaded perfectly!', 'success');
    } catch (error) {
      console.error('Upload failed:', error);
      addToast('Failed to upload image. Try a smaller one!', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleScrollToForm = (e) => {
    e.preventDefault();
    document.getElementById('full-form-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFinalSubmit = async (event) => {
    event.preventDefault();

    if (!form.customerName || !form.phone || !form.email) {
      addToast('Please fill in your contact details!', 'error');
      return;
    }

    setSubmitting(true);
    
    try {
      await api.post('/customRequests', {
        customerName: form.customerName,
        email: form.email,
        phone: form.phone,
        productDetails: form.what,
        referenceImage: form.referenceImage,
        specialRequests: form.specialRequests
      });
      
      addToast('✓ Request Received! We will get back to you soon.', 'success');
      setForm({ what: '', colors: '', when: '', customerName: '', email: '', phone: '', referenceImage: '', specialRequests: '' });
      
    } catch (error) {
      addToast(error.response?.data?.message || 'Something went wrong', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToForm = useCallback(() => {
    document
      .getElementById("customOrderForm")
      ?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <>
      <style>{styles}</style>

      <div className="page">
        {/* HERO */}
        <section className="hero">
          <img
            className="hero-image"
            src="https://res.cloudinary.com/dvobdamjr/image/upload/v1787510392/ChatGPT_Image_Aug_24_2026_12_09_26_AM_ktuk9k.png"
            alt="Softoi handmade crochet custom creation"
          />


        </section>

        {/* FORM */}
        {/* FORM SECTION */}
        <section id="full-form-section" className="custom-section" style={{ padding: '40px 20px' }}>
          <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'left' }}>
            <h2 className="section-title" style={{ marginBottom: '24px' }}>Tell us about your idea</h2>

            <form className="order-form" onSubmit={handleFinalSubmit} style={{ background: '#fffdfb', padding: 'clamp(20px, 4vw, 30px)', borderRadius: '24px', boxShadow: '0 14px 45px rgba(237, 91, 130, 0.12)' }}>
              <label className="field" style={{ background: '#fffaf8' }}>
                <span className="field-copy">
                  <span className="field-label">Your Name *</span>
                  <input name="customerName" required type="text" placeholder="" onChange={handleChange} value={form.customerName} />
                </span>
              </label>

              <label className="field" style={{ background: '#fffaf8' }}>
                <span className="field-copy">
                  <span className="field-label">Phone Number *</span>
                  <input name="phone" required type="tel" placeholder="+91" onChange={handleChange} value={form.phone} />
                </span>
              </label>

              <label className="field" style={{ background: '#fffaf8' }}>
                <span className="field-copy">
                  <span className="field-label">Email Address *</span>
                  <input name="email" required type="email" placeholder="" onChange={handleChange} value={form.email} />
                </span>
              </label>

              <label className="field" style={{ background: '#fffaf8' }}>
                <span className="field-copy">
                  <span className="field-label">What would you like? *</span>
                  <input name="what" required type="text" placeholder="Crochet toy, keychain, bouquet..." onChange={handleChange} value={form.what} />
                </span>
              </label>

              <div className="field" style={{ minHeight: 'auto', padding: '16px 15px', display: 'block', background: '#fffaf8' }}>
                <span className="field-label" style={{ marginBottom: '10px' }}>Reference Image (Optional)</span>
                {form.referenceImage ? (
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <img src={form.referenceImage} alt="Ref" style={{ width: '85px', height: '85px', objectFit: 'cover', borderRadius: '12px', border: '1.5px solid #f1d3cd' }} />
                    <button type="button" onClick={() => setForm({...form, referenceImage: ''})} style={{ position: 'absolute', top: -8, right: -8, background: '#fff', border: '1.5px solid #f1d3cd', borderRadius: '50%', width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ed698a', fontSize: '16px', lineHeight: 1, boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>×</button>
                  </div>
                ) : (
                  <div onClick={() => fileInputRef.current?.click()} style={{ background: '#fff5f3', border: '1.5px solid #f2d7d2', borderRadius: '14px', padding: '20px', textAlign: 'center', cursor: 'pointer', color: '#ed698a', fontSize: '14px', fontWeight: 600, transition: '0.2s' }} onMouseOver={(e) => e.currentTarget.style.background='#ffebea'} onMouseOut={(e) => e.currentTarget.style.background='#fff5f3'}>
                    {uploading ? 'Uploading...' : 'Click here to upload an image ♡'}
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" style={{ display: 'none' }} />
                  </div>
                )}
              </div>

              <label className="field" style={{ background: '#fffaf8' }}>
                <span className="field-copy">
                  <span className="field-label">Special Requests (Optional)</span>
                  <input name="specialRequests" type="text" placeholder="e.g. Needs gift wrapping" onChange={handleChange} value={form.specialRequests} />
                </span>
              </label>

              <button className="submit" type="submit" disabled={submitting} style={{ marginTop: '20px', height: '64px', fontSize: '19px', boxShadow: '0 8px 20px rgba(239, 99, 136, 0.25)' }}>
                {submitting ? 'Sending Request...' : '♡   Confirm Custom Order'}
              </button>
            </form>
          </div>
        </section>

        {/* PREVIOUS CREATIONS */}
        {previousCreations.length > 0 && (
          <section className="creations">
            <div className="section-head">
              <h2>Your Previous Creations <span>♡</span></h2>
            </div>
  
            <div className="creation-track">
              {previousCreations.map(c => (
                <article key={c._id} className="creation-card">
                  <img className="creation-image" src={c.image} alt={c.productName} />
                  <div className="creation-info">
                    <div className="creation-name">{c.productName}</div>
                    <div className="delivered" style={{ fontStyle: 'italic', color: '#684f48' }}>"{c.customerFeedback}"</div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* TESTIMONIALS */}
        {realReviews.length > 0 && (
          <section className="testimonials">
            <div className="section-head">
              <h2>Love From Our Customers <span>♡</span></h2>
            </div>
            <div className="testimonial-marquee-outer">
              <div className="testimonial-track" style={{ animationDuration: `${Math.max(15, realReviews.length * 4)}s` }}>
                {[...realReviews, ...realReviews].map((r, i) => (
                  <article key={`${r._id}-${i}`} className="testimonial">
                    <div className="quote" aria-hidden="true">
                      <svg viewBox="0 0 34 28" width="100%" height="100%">
                        <path fill="currentColor" d="M2 14V8.5C2 4.9 4.8 2 8.4 2H14v5.4H9.8c-1.2 0-2.2 1-2.2 2.2V11H14v9.1c0 3.3-2.6 5.9-5.9 5.9H2V14Zm18 0V8.5C20 4.9 22.8 2 26.4 2H32v5.4h-4.2c-1.2 0-2.2 1-2.2 2.2V11H32v9.1c0 3.3-2.6 5.9-5.9 5.9H20V14Z" />
                      </svg>
                    </div>
                    <p className="review">"{r.comment}"</p>
                    <div className="customer">{r.userName}</div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* BOTTOM CTA */}
        <section className="bottom-cta">
          <div className="cta-left">
            <div className="heart-yarn">♡</div>
            <div>
              <div className="cta-title">Every stitch is a hug</div>
              <div className="cta-copy">Let’s make something beautiful together ♡</div>
            </div>
          </div>

          <button className="chat" onClick={() => window.open('https://www.instagram.com/softtoi', '_blank')}>
            Chat With Us  ◌
          </button>
        </section>

      </div>
    </>
  );
}