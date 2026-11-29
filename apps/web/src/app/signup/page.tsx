"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import Image from "next/image";
const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export default function Signup() {
  return (
    <Dialog open>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-sm"
      >
        <DialogHeader>
          <DialogTitle>Log in or sign up</DialogTitle>
          <DialogDescription>
            Get started for free
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <Button asChild variant="outline" className="w-full">
            <a href={`${BASE_URL}/auth/google`}>
              <Image src="/google.svg" alt="" width={16} height={16} />
              Continue with Google
            </a>
          </Button>
          
          <Button asChild variant="outline" className="w-full">
            <a href={`${BASE_URL}/auth/github`}>
              <Image src="/github.svg" alt="" width={16} height={16} />
              Continue with GitHub
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}