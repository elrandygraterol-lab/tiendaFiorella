import AdminLayout from "@/components/admin/AdminLayout";

export const metadata = {
    title: "FIOMEC. - Administración",
    description: "FIOMEC. - Administración de repuestos para motos.",
};

export default function RootAdminLayout({ children }) {

    return (
        <>
            <AdminLayout>
                {children}
            </AdminLayout>
        </>
    );
}
