import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 py-4 px-6 mt-8">
      <div className="flex justify-between items-center text-sm text-gray-500">
        <div>
          <span>© 2024 Smart Pricing Engine. All rights reserved.</span>
        </div>
        <div className="flex space-x-6">
          <a href="#" className="hover:text-gray-700">Privacy Policy</a>
          <a href="#" className="hover:text-gray-700">Terms of Service</a>
          <a href="#" className="hover:text-gray-700">Documentation</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;