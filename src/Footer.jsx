import React from "react";
import "remixicon/fonts/remixicon.css";

function Footer() {
  return (
    <footer className="bg-black px-4 py-8 text-center text-white md:px-5 md:py-10">
      <h2 className="mb-6 text-3xl md:text-4xl">Follow me on</h2>
      <div className="mb-6 flex justify-center gap-8 text-3xl md:text-4xl">
        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
          <i className="ri-facebook-box-fill hover:text-blue-500 transition-all duration-300"></i>
        </a>
        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
          <i className="ri-instagram-line hover:text-pink-500 transition-all duration-300"></i>
        </a>
        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
          <i className="ri-twitter-x-line hover:text-gray-300 transition-all duration-300"></i>
        </a>
        <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
          <i className="ri-linkedin-box-fill hover:text-blue-400 transition-all duration-300"></i>
        </a>
        <a href="https://github.com" target="_blank" rel="noopener noreferrer">
          <i className="ri-github-fill hover:text-gray-300 transition-all duration-300"></i>
        </a>
      </div>

      <p className="mb-4 text-lg md:text-xl">
        Email:pratikdash9938@gmail.com
      </p>

      <p className="text-sm mt-6 text-gray-400">
        &copy; {new Date().getFullYear()} Pratik Kumar Dash. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;
