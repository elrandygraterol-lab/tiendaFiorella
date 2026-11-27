'use client'
import AdminNavbar from "./AdminNavbar"
import AdminSidebar from "./AdminSidebar"

const AdminLayout = ({ children }) => {

    return (
        <div className="flex flex-col h-screen">
            <AdminNavbar />
            <div className="flex flex-1 items-start min-h-0 overflow-y-auto no-scrollbar">
                <AdminSidebar />
                <div className="flex-1 min-w-0 h-full p-4 sm:p-6 lg:p-8 overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    )
}

export default AdminLayout
