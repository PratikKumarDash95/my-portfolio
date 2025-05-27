import React, { useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import "remixicon/fonts/remixicon.css";
import "./App.css";
import { useNavigate } from "react-router-dom";


function App() {
  const [showContent, setShowContent] = useState(false);
  const navigate = useNavigate();

  const handleMoreClick = () => {
    navigate("/more");
  };

  useGSAP(() => {
    const tl = gsap.timeline();

    tl.to(".vi-mask-group", {
      rotate: 10,
      duration: 2,
      ease: "Power4.easeInOut",
      transformOrigin: "50% 50%",
    }).to(".vi-mask-group", {
      scale: 10,
      duration: 2,
      delay: -1.8,
      ease: "Expo.easeInOut",
      transformOrigin: "50% 50%",
      opacity: 0,
      onUpdate: function () {
        if (this.progress() >= 0.9) {
          document.querySelector(".svg").remove();
          setShowContent(true);
          this.kill();
        }
      },
    });
  });

  useGSAP(() => {
    if (!showContent) return;

    gsap.to(".main", {
      scale: 1,
      rotate: 0,
      duration: 2,
      delay: "-1",
      ease: "Expo.easeInOut",
    });

    gsap.to(".bg", {
      scale: 1.1,
      rotate: 0,
      duration: 2,
      delay: "-.8",
      ease: "Expo.easeInOut",
    });

    gsap.to(".character", {
      scale: 1.4,
      x: "-50%",
      bottom: "-25%",
      rotate: 0,
      duration: 2,
      delay: "-.8",
      ease: "Expo.easeInOut",
    });

    gsap.to(".text", {
      scale: 1,
      rotate: 0,
      duration: 2,
      delay: "-.8",
      ease: "Expo.easeInOut",
    });

    const main = document.querySelector(".main");
    main?.addEventListener("mousemove", function (e) {
      const xMove = (e.clientX / window.innerWidth - 0.5) * 40;
      gsap.to(".main .text", {
        x: `${xMove * 0.4}%`,
      });
      gsap.to(".bg", {
        x: xMove * 1.7,
      });
    });
  }, [showContent]);

  return (
    <>
      <div className="svg flex items-center justify-center fixed top-0 left-0 z-[100] w-full h-screen overflow-hidden bg-[#000]">
        <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
          <defs>
            <mask id="viMask">
              <rect width="100%" height="100%" fill="black" />
              <g className="vi-mask-group">
                <text
                  x="50%"
                  y="50%"
                  fontSize="250"
                  textAnchor="middle"
                  fill="white"
                  dominantBaseline="middle"
                  fontFamily="Arial Black"
                >
                  DASH
                </text>
              </g>
            </mask>
          </defs>
          <image
            href="./bg.png"
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid slice"
            mask="url(#viMask)"
          />
        </svg>
      </div>

      {showContent && (
        <div className="main w-full rotate-[-10deg] scale-[1.7]">
          <div className="landing overflow-hidden relative w-full h-screen bg-black">
            <div className="navbar absolute top-0 left-0 z-[10] w-full py-2 px-2">
              <div className="logo flex gap-7">
                <div className="lines flex flex-col gap-[5px]"></div>
                <img src="/cutm.png" alt="Logo" />
              </div>
            </div>

            <div className="imagesdiv relative overflow-hidden w-full h-screen">
              <img
                className="absolute scale-[1.8] rotate-[-3deg] bg top-0 left-0 w-full h-full object-cover"
                src="./bg.png"
                alt=""
              />

              <div className="text text-white flex flex-col gap-3 absolute top-20 right-20 scale-[1.4] rotate-[-10deg] text-right items-end">
                <h1 className="text-[12rem] leading-none">PRATIK</h1>
                <h1 className="text-[12rem] leading-none">KUMAR</h1>
                <h1 className="text-[12rem] leading-none">DASH</h1>
              </div>

              <img
                className="absolute character -bottom-[150%] left-1/2 -translate-x-1/2 scale-[3] rotate-[-20deg]"
                src="./girlbg.png"
                alt=""
              />
            </div>

            <div className="btmbar text-white absolute bottom-0 left-0 w-full py-15 px-10 bg-gradient-to-t from-black to-transparent">
              <img
                className="absolute h-[150px] top-1/3 left-1/18 -translate-x-1/2 -translate-y-1/2"
                src="./ps5.png"
                alt=""
              />
            </div>
          </div>

          <div className="w-full h-screen flex flex-col items-center justify-center bg-black relative text-white">
            <h2 className="text-6xl font-bold absolute top-6 text-center">ACHIEVEMENTS</h2>

            <div className="cntnr flex w-full h-[80%] px-10 mt-20 items-center justify-center gap-8">
              <div className="limg w-[35%] h-full flex items-center justify-end">
                <img
                  className="h-[90%] object-contain"
                  src="./imag.png"
                  alt="Character"
                />
              </div>

              <div className="rimg w-[55%] h-full flex flex-col items-center justify-center">
                <div className="flex gap-10 mb-8 w-full justify-center items-center">
                  <div className="group perspective w-[42%]">
                    <div className="card hover-red">
                      <img
                        src="/cft1.png"
                        alt="Certificate 1"
                        className="w-full h-auto object-contain rounded"
                      />
                    </div>
                  </div>
                  <div className="group perspective w-[50%]">
                    <div className="card hover-orange">
                      <img
                        src="/cft2.png"
                        alt="Certificate 2"
                        className="w-full h-auto object-contain rounded"
                      />
                    </div>
                  </div>
                </div>

                <button
                  className="glow-button bg-yellow-500 px-14 py-5 text-black text-xl font-semibold rounded" 
                  onClick={handleMoreClick}
                >
                  MORE ABOUT ME
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;