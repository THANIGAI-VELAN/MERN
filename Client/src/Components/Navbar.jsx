import React, { useContext } from 'react'
import { assets } from '../assets/assets.js'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../Context/AppContext.jsx';


const Navbar = () => {
  const navigate = useNavigate();
  const { userData, isLoggedIn, isLoading, setisLoggedIn, setuserData } = useContext(AppContext);
  
  console.log('Navbar Component - isLoggedIn:', isLoggedIn, 'userData:', userData);

  const handleLogout = () => {
    setisLoggedIn(false);
    setuserData(null);
    navigate('/login');
  };

  return (
    <div className='w-full flex justify-between items-center p-4 sm:p-6'>
      <img src={assets.logo} alt="Logo" className='w-28 sm:w-32' />
      {!isLoading && isLoggedIn && userData?.name ? (
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-gray-800 text-white flex items-center justify-center text-xl font-semibold cursor-pointer">
            {userData.name[0].toUpperCase()}
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            Logout
          </button>
        </div>
      ) : (
        <button 
          onClick={() => navigate('/login')} 
          className='flex items-center gap-2 border border-gray-600 rounded-full px-6 py-2 text-gray-800 hover:bg-gray-100 transition-all'
        >
          login <img src={assets.arrow_icon} alt="User" />
        </button>
      )}
    </div>
  )
}

export default Navbar
