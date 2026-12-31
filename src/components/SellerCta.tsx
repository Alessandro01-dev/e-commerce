"use client";

import { useTransition } from "react";
import toast from "react-hot-toast";
import { becomeSellerAction } from "@/app/actions/seller";

export default function SellerCta() {
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = await becomeSellerAction();
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Your seller account is active");
    });
  };

  return (
    <button
      type="button"
      className="btn btn-dark"
      disabled={isPending}
      onClick={handleClick}
    >
      {isPending ? (
        <span className="spinner-border spinner-border-sm" />
      ) : (
        "Start selling"
      )}
    </button>
  );
}
