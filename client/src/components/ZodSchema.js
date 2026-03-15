import {z} from 'zod'


export const loginSchema = z.object({
    email:z.email('Invalid email address'),
    password:z.string().min(6,"Password must be of atleast 6 characters long")
})

export const signupSchema = z.object({
    email:z.email('Invalid email address'),
    email:z.string().min(5,'Min. of 5 characters are required'),
    password:z.string().min(6,"Password must be of atleast 6 characters long")
})