import { NavLink } from 'react-router-dom'

const Links = [
    { to: "/", label: "Workspace" },
    { to: "/notifications", label: "Notifications" },
    { to: "/profile", label: "Profile" },
];

function Sidebar({ open, onClose }) {
    return (
        <aside className={`${open ? "block" : "hidden"} w-full bg-gray-900 p-4 text-white md:block md:w-56`}>
            <h2 className="mb-6 text-xl font-bold">ProjectFlow</h2>
            <nav className="space-y-1">
                {
                    Links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end onClick={onClose}
                            className={({ isActive }) =>
                                `block rounded-lg px-3 py-2 ${isActive ? "bg-blue-600" : "hover:bg-gray-800"}`
                            }>
                            {link.label}
                        </NavLink>
                    ))
                }
            </nav>
        </aside>
    );
}
export default Sidebar;