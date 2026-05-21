import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const projects = [
  {
    title: "AI Health Diagnoser",
    desc: "AI-based diagnostic system for medical images and symptoms.",
    tech: ["TensorFlow", "NLP", "React", "FastAPI"],
    link: "https://github.com/your-ai-health",
  },
  {
    title: "IoT Smart Attendance",
    desc: "RFID-based attendance system with Excel export and real-time tracking.",
    tech: ["ESP32", "MFRC522", "Firebase", "C++"],
    link: "https://github.com/your-iot-attendance",
  },
  {
    title: "NeoFuturistic Smart Lock",
    desc: "Environmental monitoring smart lock system with alert notifications.",
    tech: ["ESP32", "MQ Sensors", "React", "Twilio"],
    link: "https://github.com/your-smart-lock",
  },
];

const certifications = [
  { title: "AWS Certified Developer", image: "/aithon.png" },
  { title: "Google Cloud Engineer", image: "/nxtwave.png" },
  { title: "AI & ML Expert", image: "/rfcyber.png" },
  { title: "AWS Certified Developer", image: "/trithon.png" },
  { title: "AWS Certified Developer", image: "/rfdata.png" },
  { title: "AWS Certified Developer", image: "/d3.jpg" },
];

const tags = [
  "React",
  "Tailwind",
  "Firebase",
  "Java Script",
  "MongoDb",
  "Node.js",
  "Next.js",
  "FastAPI",
];

export default function More() {
  return (
    <div className="page-wrapper">
      <div
        className="relative min-h-screen overflow-x-hidden bg-black px-4 py-6 text-white font-sans md:px-6"
        style={{
          backgroundImage: 'url("/image.png")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <motion.div
          className="absolute left-4 top-4 z-50 cursor-pointer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.1 }}
        >
          <Link to="/" className="flex items-center text-yellow-400 transition-colors hover:text-yellow-300">
            <svg
              xmlns="https://www.w3.org/2000/svg"
              className="mr-1 h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            <span className="font-medium">Home</span>
          </Link>
        </motion.div>

        <div className="absolute inset-0 pointer-events-none opacity-20" />

        <motion.h2
          className="mb-8 text-center text-3xl font-bold text-yellow-400 font-serif md:text-4xl"
          style={{ textShadow: "0 0 10px rgba(255, 255, 255, 0.5)" }}
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Skills
        </motion.h2>

        <div className="relative z-10 mb-10 flex flex-wrap justify-center gap-3">
          {tags.map((tag, idx) => (
            <motion.span
              key={idx}
              className="rounded-full bg-yellow-400/10 px-4 py-1 text-xs uppercase tracking-widest text-yellow-300 shadow-md backdrop-blur-sm"
              whileHover={{ scale: 1.15, backgroundColor: "#facc15", color: "#000" }}
              transition={{ duration: 0.3 }}
            >
              {tag}
            </motion.span>
          ))}
        </div>

        <div className="h-16 md:h-24" />

        <motion.h2
          className="mb-8 text-center text-3xl font-bold text-yellow-400 font-serif md:text-4xl"
          style={{ textShadow: "0 0 10px rgba(255, 255, 255, 0.5)" }}
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Projects
        </motion.h2>

        <div className="relative z-10 mx-auto grid max-w-6xl gap-6 px-2 md:grid-cols-3 md:px-4">
          {projects.map((project, idx) => (
            <motion.div
              key={idx}
              className="cursor-pointer rounded-xl border border-white/10 bg-white/10 p-5 shadow-xl backdrop-blur-md transition-all hover:border-yellow-400"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: idx * 0.2 }}
              whileHover={{ scale: 1.03 }}
            >
              <h3 className="mb-2 text-xl font-bold text-yellow-300">{project.title}</h3>
              <p className="mb-3 text-sm text-gray-300">{project.desc}</p>
              <div className="mb-3 flex flex-wrap gap-2 text-xs text-yellow-100">
                {project.tech.map((tech, i) => (
                  <span key={i} className="rounded bg-yellow-600/20 px-2 py-1">
                    {tech}
                  </span>
                ))}
              </div>
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-yellow-400 hover:underline"
              >
                View Project
              </a>
            </motion.div>
          ))}
        </div>

        <div className="h-12 md:h-16" />

        <motion.h2
          className="mt-5 mb-10 text-center text-3xl font-bold text-yellow-400 font-Pricedown md:text-4xl"
          style={{ textShadow: "0 0 10px rgba(255, 255, 255, 0.5)" }}
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Certifications
        </motion.h2>

        <div className="relative z-10 flex flex-wrap justify-center gap-10 px-4 md:gap-16 md:px-8">
          {certifications.map((cert, idx) => (
            <motion.div
              key={idx}
              className="relative h-[14rem] w-full max-w-[22rem] rounded-2xl bg-gradient-to-br from-yellow-400 via-yellow-600 to-yellow-400 p-1 shadow-2xl transition-transform duration-500 hover:scale-105 hover:animate-none md:h-[15rem] md:max-w-[24rem]"
            >
              <motion.div
                className="flex h-full w-full flex-col items-center justify-center rounded-2xl bg-black p-3"
                whileHover={{ rotateY: 20 }}
                transition={{ duration: 0.6 }}
                style={{ transformStyle: "preserve-3d" }}
              >
                <img
                  src={cert.image}
                  alt={cert.title}
                  className="h-full w-full rounded-xl object-contain"
                />
                <motion.p
                  className="mt-2 text-center text-sm font-medium text-yellow-300"
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                >
                  {cert.title}
                </motion.p>
              </motion.div>
            </motion.div>
          ))}
        </div>

        <section className="relative z-10 mx-auto mt-20 max-w-5xl px-4 text-center text-yellow-300">
          <h2 className="mb-8 text-3xl font-bold md:text-4xl">Address</h2>
          <div className="flex justify-center">
            <div className="w-full max-w-lg">
              <h3 className="mb-4 text-xl font-semibold md:text-2xl">
                Centurion University, Bhubaneswar (CUTM)
              </h3>
              <iframe
                title="Centurion University Bhubaneswar"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3745.785062558414!2d85.70305901540693!3d20.175918410443498!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a19aec948fe62ef%3A0xb6c968c7957b6b4f!2sCenturion%20University%20of%20Technology%20%26%20Management%2C%20Bhubaneswar%20(CUTM)!5e0!3m2!1sen!2sin!4v1688059456523!5m2!1sen!2sin"
                width="100%"
                height="300"
                className="w-full rounded-xl border-4 border-yellow-400"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <p className="mt-2 text-yellow-400">Bhubaneswar, Odisha, India</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
