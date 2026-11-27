import { Outfit } from "next/font/google";
import { Toaster } from "react-hot-toast";
import StoreProvider from "@/app/StoreProvider";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata = {
    title: "FIOMEC. - Repuestos de motos en San Juan de los Morros",
    description: "FIOMEC. - Repuestos y accesorios para motos en San Juan de los Morros, Guárico, con entrega en La Villa, Cagua, Maracay y alrededores.",
};

export default function RootLayout({ children }) {
    return (
        <html lang="es">
            <body className={`${outfit.className} antialiased`}>
                <StoreProvider>
                    <Toaster />
                    {children}
                </StoreProvider>
            </body>
        </html>
    );
}
