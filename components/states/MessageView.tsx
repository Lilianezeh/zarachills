import { SearchIcon } from "@/components/icons";

/**
 * Full-page message (404, something went wrong) in the look of the old site's empty cart:
 * round tinted icon, heading, short text and pill buttons.
 */
export default function MessageView({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="pt-20 min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-6">
          <SearchIcon className="h-12 w-12 text-primary-300" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-dark-600 dark:text-white mb-3">{title}</h1>
        <p className="text-dark-200 dark:text-white mb-6">{text}</p>
        <div className="flex flex-wrap gap-4 justify-center">{children}</div>
      </div>
    </div>
  );
}
