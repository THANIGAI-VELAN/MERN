import React, { useState } from 'react'
import { assets } from '../assets/assets';
import { useContext } from 'react';
import { AppContext } from '../Context/AppContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const login = () => {
  const { backendUrl, isLoggedIn, setisLoggedIn, userData, setuserData, getUserData } = useContext(AppContext);
  const navigate = useNavigate()
  const [state, setstate] = useState('Sign Up');
  const [name, setname] = useState('');
  const [email, setemail] = useState('');
  const [password, setpassword] = useState('');

  const onSubmitHandler = async (e) => {
    try {
      e.preventDefault();
      axios.defaults.withCredentials = true;
      if (state === 'Sign Up') {
        const { data } = await axios.post(backendUrl + '/api/auth/register', { name, email, password });
        if (data.success) {
          toast.success(data.message);
          setisLoggedIn(true);
          getUserData();
          navigate('/');

        } else {
          toast.error(data.message);
        }
      } else {
        const { data } = await axios.post(backendUrl + '/api/auth/login', { email, password });
        if (data.success) {

          setisLoggedIn(true);
          getUserData();
          toast.success(data.message);
          navigate('/');
        } else {
          toast.error(data.message);
        }
      }


    } catch (err) {
      console.log("Error in form submission", err);
      // Prefer server-provided message when available
      const serverMsg = err?.response?.data?.message || err?.message || 'Request failed';
      toast.error(serverMsg);
    }

  }
  return (
    <div className='flex items-center justify-center min-h-screen px-6 sm:px-0 bg-gradient-to-br from-blue-200 to-purple-300'>
      <img onClick={() => navigate('/')} src={assets.logo} alt="" className='absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer' />
      <div className='bg-slate-900 p-10 rounded-lg shadow-lg w-full sm:w-96 text-indigo-300 text-sm'>
        <h2 className='text-3xl font-semibold text-white text-center mb-3 '>{state === 'Sign Up' ? 'Create Account' : 'Log  Account'}</h2>
        <p className='text-center gap-2 text-sm mb-5'>{state === 'Sign Up' ? 'Create your account' : 'Log into your account'}</p>

        <form onSubmit={onSubmitHandler}>
          {state === 'Sign Up' && (<div className='mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
            <img src={assets.person_icon} alt="" />
            <input type="text" className='bg-transparent outline-none text-gray-50' placeholder=' Full Name ' onChange={e => setname(e.target.value)} value={name} />
          </div>)}

          <div className='mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
            <img src={assets.mail_icon} alt="" />
            <input type="email" className='bg-transparent outline-none text-gray-50' placeholder=' Email ' onChange={e => setemail(e.target.value)} value={email} />
          </div>
          <div className='mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
            <img src={assets.lock_icon} alt="" />
            <input type="password" className='bg-transparent outline-none text-gray-50' placeholder=' Password ' onChange={e => setpassword(e.target.value)} value={password} />
          </div>
          <p onClick={() => navigate('/reset-password')} className='mb-4 text-indigo-500 cursor-pointer'>Forget Password ?</p>
          <button className='w-full py-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-indigo-900 font-medium text-white'> {state} </button>

        </form>
        {state === 'Sign Up' ? (<p className='text-gray-400 text-center text-xs mt-4'>Already Have an Account ?
          <span className='text-indigo-500 cursor-pointer underline p-2 gap-2' onClick={() => setstate('Log In')}>Log In</span>
        </p>) : (<p className='text-gray-400 text-center text-xs mt-4'>Don't have an account  ?
          <span className='text-indigo-500 cursor-pointer underline p-2 gap-2' onClick={() => setstate('Sign Up')}>Sign up</span>
        </p>)}


      </div>
    </div>
  )
}

export default login
