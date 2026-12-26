import { StorageService } from "@/app/generated/prisma/enums";
import { createMedia, FileUploadError, supabase } from "@/lib/media";
import prisma from "@/lib/prisma";
import { getUserInformation, isAuthenticated } from "@/utils/authentication";
import { NextURL } from "next/dist/server/web/next-url";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {

    try {

        const formData = await req.formData()

        const file = formData.get("mediaFile") as File

        console.log(file)

        let userId

        if (await isAuthenticated(req)) {
            const userInformation = await getUserInformation(req)

            userId = userInformation.id
        }

        //creaet media record

        const media = await createMedia(file, userId)

        return NextResponse.json({ message: "Media uploaded successfully", media: media }, { status: 200 })

    } catch (error) {

        if (error instanceof FileUploadError) {
            return NextResponse.json({ message: error.message }, { status: 400 })
        }

        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 })
    }

}

export async function GET(req: NextRequest) {

    try {

        const id = req.nextUrl.searchParams.get("id") || ""

        const media = await prisma.media.findUnique({
            where: {
                id: id
            }
        })

        if (!media) {
            return NextResponse.json({ message: "Media not found" }, { status: 404 })
        }

        if (media.storageService === StorageService.AWS_S3) {

            return NextResponse.json({ message: "Please contact developer to get media url" }, { status: 500 })

        } else if (media.storageService === StorageService.SUPABASE) {

            const {data, error} = await supabase.storage.from("media").createSignedUrl(media.name, 60)

            if(error){
                return NextResponse.json({message:"Error creating signed url"},{status:500})
            }

            return NextResponse.redirect(data?.signedUrl)

        }

    } catch (error) {
        return NextResponse.json({ message: "Internal server error" }, { status: 500 })
    }

}   