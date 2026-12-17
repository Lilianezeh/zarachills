import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import MessageView from "@/components/states/MessageView";

export default function NotFoundView() {
  return (
    <MessageView title="Page Not Found" text="We couldn't find the page you were looking for. It may have moved.">
      <Link href="/shop" className="btn-primary">
        Shop Blends <ArrowRightIcon className="h-4 w-4" />
      </Link>
      <Link href="/" className="btn-outline">
        Back to Home
      </Link>
    </MessageView>
  );
}
