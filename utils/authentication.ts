import { NextRequest, NextResponse } from "next/server";
import * as jose from 'jose'
import { boolean } from "zod";
import { Permissions, Role } from "@/app/generated/prisma/enums";
import UserJWTInfoSchema, { UserJWTInfo } from "@/dto/userJWTInfo";

//user not found exception
export class UserNotFoundException extends Error {
    constructor(message: string) {
        super(message)
        this.name = "UserNotFoundException"
    }
}

export class InvalidUserInformationException extends Error {
    constructor(message: string) {
        super(message);
        this.name = "InvalidUserInformationException";
    }
}

export async function isAuthenticated(req: NextRequest): Promise<boolean> {

    const authToken = req.cookies.get("auth-token")

    if (authToken) {

        try {

            await jose.jwtVerify(
                authToken?.value || "",
                new TextEncoder().encode(process.env.JOSE_JWT_SECRET)
            )

            return true

        } catch (error) {
            return false
        }

    } else {
        return false
    }

}

export async function getUserInformation(request : NextRequest) : Promise<UserJWTInfo> {

    if(await isAuthenticated(request)){
        
        const authToken = request.cookies.get("auth-token")

        const userInformation = await jose.jwtVerify(
            authToken?.value || "",
            new TextEncoder().encode(process.env.JOSE_JWT_SECRET)
        )

        //safe parse the payload using zod
        const user = UserJWTInfoSchema.safeParse(userInformation.payload)

        if(!user.success){
            throw new InvalidUserInformationException("Invalid user information")
        }else{
            return user.data
        }


    }else{

        // throw new Error()

        throw new UserNotFoundException("User not found")

    }

}

export async function isHavePermission(req: NextRequest, permission: Permissions):Promise<boolean> {

    const userInfo = await getUserInformation(req)

    if (userInfo.permissions.includes(Permissions.ALL)) {
        return true
    }

    if (userInfo.permissions.includes(permission)) {
        return true
    } else {
        return false
    }



}

export async function isAdminUser(req : NextRequest) { 

    const user = await getUserInformation(req)

    if(user.role === Role.ADMIN){
        return true
    }else{
        return false
    }

}

export async function isStaffUser(req : NextRequest) { 

    const user = await getUserInformation(req)

    if(user.role === Role.STAFF){
        return true
    }else{
        return false
    }

}

export async function isCustomerUser(req : NextRequest) { 

    const user = await getUserInformation(req)

    if(user.role === Role.CUSTOMER){
        return true
    }else{
        return false
    }

}