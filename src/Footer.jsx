import React from "react";
import "remixicon/fonts/remixicon.css";

function Footer() {
  return (
    <footer className="bg-black text-white py-10 px-5 text-center">
      <h2 className="text-4xl mb-6">Follow me on</h2>
      <div className="flex justify-center gap-8 text-4xl mb-6">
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

      <p className="text-xl mb-4">
        Email:pratikdash9938@gmail.com
      </p>

      <p className="text-sm mt-6 text-gray-400">
        &copy; {new Date().getFullYear()} Pratik Kumar Dash. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;
