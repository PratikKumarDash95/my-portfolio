import React, { useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import "remixicon/fonts/remixicon.css";
import "./App.css";
import { useNavigate } from "react-router-dom";


function App() {
  const [showContent, setShowContent] = useState(false);
  const [showSvg, setShowSvg] = useState(true);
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
          setShowSvg(false);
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
      scale: 1.05,
      rotate: 0,
      duration: 2,
      delay: "-.8",
      ease: "Expo.easeInOut",
    });

    gsap.to(".character", {
      scale: 1.05,
      x: "-50%",
      bottom: "-48%",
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
      {showSvg && (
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
      )}

      {showContent && (
        <div className="main w-full rotate-[-8deg] scale-[1.3]">
          <div className="landing overflow-hidden relative w-full min-h-screen bg-black">
            <div className="navbar absolute top-0 left-0 z-[10] w-full px-4 py-3 md:px-6 md:py-4">
              <div className="logo flex gap-7">
                <div className="lines flex flex-col gap-[5px]"></div>
                <img className="w-28 md:w-36" src="/cutm.png" alt="Logo" />
              </div>
            </div>

            <div className="imagesdiv relative overflow-hidden w-full min-h-screen">
              <img
                className="absolute top-0 left-0 h-full w-full scale-[1.35] rotate-[-3deg] object-cover bg"
                src="./bg.png"
                alt=""
              />

              <div className="text absolute right-6 top-20 flex scale-[1.15] flex-col items-end gap-2 text-right text-white rotate-[-10deg] md:right-12 md:top-24 md:scale-[1.2]">
                <h1 className="text-[clamp(4.5rem,11vw,9rem)] leading-none">PRATIK</h1>
                <h1 className="text-[clamp(4.5rem,11vw,9rem)] leading-none">KUMAR</h1>
                <h1 className="text-[clamp(4.5rem,11vw,9rem)] leading-none">DASH</h1>
              </div>

              <img
                className="absolute character left-1/2 -bottom-[120%] -translate-x-1/2 scale-[2.25] rotate-[-20deg] md:scale-[2.5]"
                src="./girlbg.png"
                alt=""
              />
            </div>

            <div className="btmbar absolute bottom-0 left-0 w-full bg-gradient-to-t from-black to-transparent px-6 py-10 text-white md:px-10 md:py-12">
              <img
                className="absolute left-[8%] top-[38%] h-[110px] -translate-x-1/2 -translate-y-1/2 md:h-[130px]"
                src="./ps5.png"
                alt=""
              />
            </div>
          </div>

          <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-black px-4 py-16 text-white md:px-6 md:py-20">
            <h2 className="absolute top-6 text-center text-4xl font-bold md:text-5xl">ACHIEVEMENTS</h2>

            <div className="cntnr mt-20 flex w-full max-w-7xl flex-col items-center justify-center gap-8 px-6 pb-8 pt-6 md:mt-24 md:flex-row md:gap-10 md:px-10">
              <div className="limg flex w-full items-center justify-center md:h-full md:w-[35%] md:justify-end">
                <img
                  className="max-h-[24rem] object-contain md:max-h-[32rem]"
                  src="./imag.png"
                  alt="Character"
                />
              </div>

              <div className="rimg flex w-full flex-col items-center justify-center md:h-full md:w-[55%]">
                <div className="mb-8 flex w-full flex-col items-center justify-center gap-6 md:flex-row md:gap-10">
                  <div className="group perspective w-full max-w-[19rem] md:w-[42%] md:max-w-none">
                    <div className="card hover-red">
                      <img
                        src="/cft1.png"
                        alt="Certificate 1"
                        className="w-full h-auto object-contain rounded"
                      />
                    </div>
                  </div>
                  <div className="group perspective w-full max-w-[22rem] md:w-[50%] md:max-w-none">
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
                  className="glow-button rounded bg-yellow-500 px-10 py-4 text-lg font-semibold text-black md:px-12 md:py-5 md:text-xl"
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
