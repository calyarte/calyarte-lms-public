import { ThemeToggle } from "@/components/ui/themeToggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default function Home() {


   

  return (

    <>
        <section className="relative py-20">

            <div className="flex flex-col items-center text-center space-y-8 ">
                <Badge variant="outline" >
                    The future of online eduction
                </Badge>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight" >Elevate your learning experience </h1>
                <p className="max-w-[700px] text-muted-foreground md:text-xl ">A more way to learn our learning management system. Discover it</p>
                <div className="flex flex-col sm:flex-row gap-4 mt-8">
                    <Link className={buttonVariants(
                        {
                            size: "lg",
                        }
                    )} href="/courses" >Explore courses</Link>

                     <Link className={buttonVariants(
                        {
                            size: "lg",
                            variant: "outline"
                        }
                    )} href="/login" >Sign In</Link>
                </div>
            
            </div>

        </section>

        <section className="gap-6 mb-32">

        </section>
    </>

  );
}
