import "./globals.css";
import Chatbot from "@/components/Chatbot";

export const metadata = {
  title: "Amanchi Events",
  description: "A modern event and community operating system."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Chatbot />
      </body>
    </html>
  );
}
