import { SocketContext } from "@/SocketContext";
import axios from "axios";
import { createContext, useContext, useState } from "react";
import toast from "react-hot-toast";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState();

  
const [fileData, setFileData] = useState(null)

const [allusers,setallusers] = useState([])

const [onlineusers,setonlineusers] = useState([])


const [showform,setshowform] = useState('')
  

const addfileData = async (data) => {
  if(data){
    setFileData({
      name: data.name,
      type: data.type,
      size: `${data.size}`,
    })
  }
  return
}


const loginUser = async(data)=>{

  try {
    const res = await axios.post(`${import.meta.env.VITE_BACKEND_API}/user/login`,data,{
      withCredentials:true
    })
    if(res.data){
      console.log(res.data.message)
      setUser(res.data.user)
      toast.success('Login Successfull', {
  icon: '✅',
  duration: 3500,
  position: 'top-center',
  style: {
    borderRadius: '12px',
    background: 'rgba(25, 25, 25, 0.6)', // semi-transparent glossy layer
    color: '#fff',
    backdropFilter: 'blur(10px)', // 🔥 gives glassy blur effect
    WebkitBackdropFilter: 'blur(10px)', // Safari support
    border: '1px solid rgba(255, 255, 255, 0.1)', // soft highlight border
    padding: '14px 18px',
    fontSize: '14px',
    fontWeight: 500,
  },
});
    setshowform('')
    }

    return true;
  } catch (error) {
    if(error.response){
      console.log("Error :",error.response.data.message)
      toast.error(`${error.response.data.message}`, {
  icon: '❌',
  duration: 3500,
  position: 'top-center',
  style: {
    borderRadius: '12px',
    background: 'rgba(25, 25, 25, 0.6)', // semi-transparent glossy layer
    color: '#fff',
    backdropFilter: 'blur(10px)', // 🔥 gives glassy blur effect
    WebkitBackdropFilter: 'blur(10px)', // Safari support
    border: '1px solid rgba(255, 255, 255, 0.1)', // soft highlight border
    padding: '14px 18px',
    fontSize: '14px',
    fontWeight: 500,
  },
});
    }
    console.log("Network Error While Login ",error.message)
       toast.error(`${error.message}`, {
  icon: '❌',
  duration: 3500,
  position: 'top-center',
  style: {
    borderRadius: '12px',
    background: 'rgba(25, 25, 25, 0.6)', // semi-transparent glossy layer
    color: '#fff',
    backdropFilter: 'blur(10px)', // 🔥 gives glassy blur effect
    WebkitBackdropFilter: 'blur(10px)', // Safari support
    border: '1px solid rgba(255, 255, 255, 0.1)', // soft highlight border
    padding: '14px 18px',
    fontSize: '14px',
    fontWeight: 500,
  },
});
return false
  }

}

const signupUser = async(data)=>{

  try {
    const res = await axios.post(`${import.meta.env.VITE_BACKEND_API}/user/signup`,data,{
      withCredentials:true
    })
    if(res.data){
      console.log(res.data.message)
      setUser(res.data.user)
      toast.success('Signup Successfull', {
  icon: '✅',
  duration: 3500,
  position: 'top-center',
  style: {
    borderRadius: '12px',
    background: 'rgba(25, 25, 25, 0.6)', // semi-transparent glossy layer
    color: '#fff',
    backdropFilter: 'blur(10px)', // 🔥 gives glassy blur effect
    WebkitBackdropFilter: 'blur(10px)', // Safari support
    border: '1px solid rgba(255, 255, 255, 0.1)', // soft highlight border
    padding: '14px 18px',
    fontSize: '14px',
    fontWeight: 500,
  },
}); 
  setshowform('')
    }

    return true;
  } catch (error) {
    if(error.response){
      console.log("Error :",error.response.data.message)
      toast.error(`${error.response.data.message}`, {
  icon: '❌',
  duration: 3500,
  position: 'top-center',
  style: {
    borderRadius: '12px',
    background: 'rgba(25, 25, 25, 0.6)', // semi-transparent glossy layer
    color: '#fff',
    backdropFilter: 'blur(10px)', // 🔥 gives glassy blur effect
    WebkitBackdropFilter: 'blur(10px)', // Safari support
    border: '1px solid rgba(255, 255, 255, 0.1)', // soft highlight border
    padding: '14px 18px',
    fontSize: '14px',
    fontWeight: 500,
  },
});
    }
    console.log("Network Error While Login ",error.message)
       toast.error(`${error.message}`, {
  icon: '❌',
  duration: 3500,
  position: 'top-center',
  style: {
    borderRadius: '12px',
    background: 'rgba(25, 25, 25, 0.6)', // semi-transparent glossy layer
    color: '#fff',
    backdropFilter: 'blur(10px)', // 🔥 gives glassy blur effect
    WebkitBackdropFilter: 'blur(10px)', // Safari support
    border: '1px solid rgba(255, 255, 255, 0.1)', // soft highlight border
    padding: '14px 18px',
    fontSize: '14px',
    fontWeight: 500,
  },
});
return false
  }

}

const getAllUsers = async(req,res)=>{

  try {

    if(user){

      const res = await axios.get(`${import.meta.env.VITE_BACKEND_API}/user/get-users`,{
      withCredentials:true
    })

    if(res.data){
      setallusers(res.data.message)
    }

    }

    return false

  } catch (error) {
    console.log("Error inside get-all users")
    return false
  }

}

const checkAuth = async()=>{

  try {
    const res = await axios.get(`${import.meta.env.VITE_BACKEND_API}/user/check-auth`,{withCredentials:true})

    if(res.data){
      setUser(res.data.message)
    }

  } catch (error) {
    if(error.response){
      console.log(error.response.data.message)
    }
    console.log("check-auth Server Error")
  }

}

console.log("File Data :",fileData)

  return (
    <UserContext.Provider value={{ user,checkAuth,setshowform,onlineusers,setonlineusers,showform,signupUser,getAllUsers,allusers,setUser,fileData,loginUser,addfileData,setFileData }}>
      {children}
    </UserContext.Provider>
  );
};
