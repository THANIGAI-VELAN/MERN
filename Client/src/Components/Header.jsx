import React from 'react'
import {assets} from '../assets/assets.js'
import { useContext } from 'react';
import { AppContext } from '../Context/AppContext.jsx';

const Header = () => {
  const { userData, isLoggedIn, isLoading } = useContext(AppContext);
  
  console.log('Header Component - isLoggedIn:', isLoggedIn, 'userData:', userData);
  
  return (
    <div className='flex flex-col items-center px-2 text-center text-gray-800'>
      <img src={assets.header_img} alt="Header" className='w-36 h-36 rounded-full mb-7' />
      <h1 className='flex items-center gap-2 text-xl sm:text-3xl'>
        {/* Hey {(!isLoading && isLoggedIn && userData?.name) ? userData.name : 'Developer'} <img src={assets.hand_wave} alt="" className='w-8 aspect-square'/> */}
        Hey {isLoggedIn && userData?.name ? userData.name : 'Developer'} <img src={assets.hand_wave} alt="" className='w-8 aspect-square'/>
      </h1>
      <h2 className='text-3xl sm:text-5xl font-semibold mb-4'>Welcome to my platform Buddy</h2>
      <p className='text-sm sm:text-base'>Here you can find various tools and resources to enhance your development skills.</p>
      <button className='mt-4 px-6 py-2 border border-gray-600 rounded-full text-gray-800 hover:bg-gray-100 transition-all'>Get Started</button>
    </div>
  )
}

export default Header;
