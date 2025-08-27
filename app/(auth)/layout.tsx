import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";


export default function AuthLayout({ children }: { children: ReactNode }) {

    return (
        <div className="relative min-h-svh flex flex-col items-center justify-center">

            <Link href="/" className={buttonVariants(
                {
                    variant: 'outline',
                    className: 'absolute top-4 left-4'
                }
            )} >
                <ArrowLeft className="size-4" />
                Back
            </Link>
            <div className="w-full flex max-w-sm flex-col gap-6" >
                <Link href="/" className="flex gap-2 self-center items-center font-medium" >
                    CALYARTE LMS
                </Link>
                {children}
            </div>
        </div>
    )
}