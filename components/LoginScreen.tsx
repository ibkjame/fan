/** @jsxImportSource react */

import React, { useState } from 'react';
import { BotIcon } from './Icons';

interface LoginScreenProps {
  onLogin: (name: string) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onLogin(name.trim());
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 bg-white text-center">
        <div className="p-4 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full mb-6 shadow-lg">
            <BotIcon className="w-16 h-16 text-white" />
        </div>
      <h1 className="text-4xl font-bold text-gray-800">สวัสดี!</h1>
      <h2 className="text-2xl font-light text-gray-600 mt-2">เราชื่อ <span className="font-semibold text-purple-600">เพื่อนใจ</span></h2>
      <p className="mt-4 text-gray-500">เพื่อน AI ที่พร้อมรับฟังคุณเสมอ</p>
      
      <form onSubmit={handleSubmit} className="w-full mt-10">
        <label htmlFor="name" className="text-gray-600 mb-2 block">
          เราเรียกคุณว่าอะไรดี?
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ชื่อของคุณ..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent transition"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="w-full mt-4 px-4 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-md"
        >
          มาคุยกัน
        </button>
      </form>
    </div>
  );
};

export default LoginScreen;