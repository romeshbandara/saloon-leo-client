import { NextRequest, NextResponse } from "next/server"
import * as jose from 'jose'
import { Permissions } from "@/app/generated/prisma/enums"
import { InvalidUserInformationException, isHavePermission, UserNotFoundException } from "@/utils/authentication"

export async function GET(req: NextRequest) {



}

export async function POST(req: NextRequest) {

    try {

        const isAllowed = await isHavePermission(req, Permissions.CREATE_PRODUCT)

        if (!isAllowed) {
            return NextResponse.json({ message: "You are not allowed to create a product" }, { status: 403 })
        }

    } catch (error) {
        if(error instanceof UserNotFoundException){
            return NextResponse.json({ message: error.message }, { status: 404 })
        }else if(error instanceof InvalidUserInformationException){
            return NextResponse.json({ message: error.message }, { status: 400 })
        }else{
            return NextResponse.json({ message: "Internal server error" }, { status: 500 })
        }
    }
}
