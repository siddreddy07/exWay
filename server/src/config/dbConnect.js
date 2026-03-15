import { PrismaClient } from "@prisma/client";


const prisma = new PrismaClient()

export async function testDb() {
    try {

        const users = await prisma.user.findMany()
        
        console.log("Users : ",users)

    } catch (error) {
        console.log("Error : ",error.message)
    }
}