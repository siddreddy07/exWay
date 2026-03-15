import jwt from "jsonwebtoken"


export const setAuthToken = (res,userId,name)=>{

    const payload = {userId,name}

    const token = jwt.sign(payload,process.env.JWT_SECRET,{
        expiresIn:"7d"
    })

    res.cookie("token",token,{
        httpOnly:true,
        //always true http
        secure:process.env.NODE_ENV === 'production',
        samesite: "strict" ,   
        // lax/strict -->> samesite   // none --> crossSite
        maxAge: 7*24*60*60*1000
    })


    return token

}   