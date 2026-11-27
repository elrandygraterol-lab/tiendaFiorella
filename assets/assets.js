import gs_logo from "./gs_logo.jpg"
import logo from "./logo.png"
import upload_area from "./upload_area.svg"
import hero_model_img from "./hero_model_img.png"
import hero_product_img1 from "./hero_product_img1.png"
import hero_product_img2 from "./hero_product_img2.png"
import part_brake_caliper from "./part_brake_caliper.jpg"
import part_brake_disc from "./part_brake_disc.jpg"
import part_oil_filter from "./part_oil_filter.jpg"
import part_air_filter from "./part_air_filter.jpg"
import part_carburetor from "./part_carburetor.jpg"
import part_battery from "./part_battery.jpg"
import part_headlight from "./part_headlight.jpg"
import part_mirror from "./part_mirror.png"
import part_shock from "./part_shock.jpg"
import part_sprockets from "./part_sprockets.jpg"
import part_engine from "./part_engine.jpg"
import part_spark_plug from "./part_spark_plug.jpg"
import part_chain from "./part_chain.jpg"
import part_fork from "./part_fork.jpg"
import store_moto from "./store_moto.jpg"
import { ClockFadingIcon, HeadsetIcon, SendIcon } from "lucide-react";
import profile_pic1 from "./profile_pic1.jpg"
import profile_pic2 from "./profile_pic2.jpg"
import profile_pic3 from "./profile_pic3.jpg"

export const assets = {
    upload_area, hero_model_img,
    hero_product_img1, hero_product_img2, gs_logo, logo,
    product_img1: part_brake_caliper, product_img2: part_brake_disc, product_img3: part_oil_filter,
    product_img4: part_air_filter, product_img5: part_carburetor, product_img6: part_battery,
    product_img7: part_headlight, product_img8: part_mirror, product_img9: part_shock,
    product_img10: part_sprockets, product_img11: part_engine, product_img12: part_spark_plug,
}

export const categories = ["Frenos", "Motor", "Transmisión", "Suspensión", "Eléctrico", "Llantas", "Accesorios", "Repuestos"];

export const dummyRatingsData = [
    { id: "rat_1", rating: 4.2, review: "El kit de frenos quedó perfecto en mi moto. La calidad de las pastillas y el disco se siente muy superior a lo que había probado antes. El envío llegó antes de lo esperado a San Juan de los Morros.", user: { name: 'Valentina Rojas', image: profile_pic1 }, productId: "prod_1", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Kit de freno Brembo', category:'Frenos', id:'prod_1'} },
    { id: "rat_2", rating: 5.0, review: "El filtro de aceite llegó sellado y con la referencia exacta para mi moto. Ya lo instalé y el motor trabaja mucho más parejo. Recomendado para quienes hacemos mantenimiento cada mes.", user: { name: 'Carlos Mendoza', image: profile_pic2 }, productId: "prod_3", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Filtro de aceite Hiflo', category:'Motor', id:'prod_3'} },
    { id: "rat_3", rating: 4.1, review: "La batería llegó bien protegida y con buena carga. La instalé en una 150cc y arranca sin problema. Le doy cuatro estrellas porque el empaque podría ser un poco más rígido.", user: { name: 'Andrés Gutiérrez', image: profile_pic3 }, productId: "prod_6", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Batería 12V para moto', category:'Eléctrico', id:'prod_6'} },
    { id: "rat_4", rating: 5.0, review: "El faro LED ilumina muchísimo más que el original. La instalación fue sencilla y el acabado se ve muy bien en la moto. Excelente relación precio-calidad.", user: { name: 'Camila Torres', image: profile_pic1 }, productId: "prod_7", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Faro LED delantero', category:'Eléctrico', id:'prod_7'} },
    { id: "rat_5", rating: 4.3, review: "El kit de arrastre se siente resistente y encajó sin problemas. La cadena viene con el largo adecuado y los piñones tienen buen acabado. Buena opción para motos de trabajo.", user: { name: 'Diego Ramírez', image: profile_pic2 }, productId: "prod_10", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Kit de arrastre y piñones', category:'Transmisión', id:'prod_10'} },
    { id: "rat_6", rating: 5.0, review: "Las bujías NGK son originales y se nota en el arranque y el consumo. Pedí varias para el taller y todas llegaron en perfecto estado. Volveré a comprar.", user: { name: 'Sofía Herrera', image: profile_pic3 }, productId: "prod_12", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Bujías NGK', category:'Motor', id:'prod_12'} },
]

export const dummyStoreData = {
    id: "store_1",
    userId: "user_1",
    name: "FIOMEC Repuestos",
    description: "FIOMEC es tu tienda de repuestos y accesorios para motos en San Juan de los Morros, Guárico. Trabajamos con frenos, filtros, transmisión, suspensión y componentes eléctricos para que tu moto siga rodando con seguridad en la ciudad, la carretera o el taller.",
    username: "fiomec",
    address: "Av. Bolívar, Sector Centro, San Juan de los Morros, Guárico, Venezuela",
    status: "approved",
    isActive: true,
    logo: store_moto,
    email: "ventas@fiomec.com",
    contact: "+58 412 000 0000",
    createdAt: "2025-09-04T09:04:16.189Z",
    updatedAt: "2025-09-04T09:04:44.273Z",
    user: {
        id: "user_31dOriXqC4TATvc0brIhlYbwwc5",
        name: "Equipo FIOMEC",
        email: "equipo@fiomec.com",
        image: gs_logo,
    }
}

export const productDummyData = [
    {
        id: "prod_1",
        name: "Kit de freno Brembo",
        description: "Kit de freno delantero con pinza y disco de alto rendimiento. Diseñado para motos deportivas y de calle que exigen frenadas firmes y seguras. Incluye componentes de alta resistencia a la temperatura y al desgaste. Compatible con los principales modelos de 150cc a 600cc.",
        mrp: 129,
        price: 89.90,
        images: [part_brake_caliper, part_brake_disc, part_chain, part_fork],
        category: "Frenos",
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        rating: dummyRatingsData,
        createdAt: 'Sat Jul 29 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 29 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_2",
        name: "Disco de freno Honda CBR",
        description: "Disco de freno ventilado para motos Honda CBR y modelos compatibles. Fabricado en acero inoxidable de alta dureza para mantener una frenada constante y reducir el calentamiento en uso intensivo.",
        mrp: 79,
        price: 54.90,
        images: [part_brake_disc, part_brake_caliper],
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        category: "Frenos",
        rating: dummyRatingsData,
        createdAt: 'Sat Jul 28 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 28 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_3",
        name: "Filtro de aceite Hiflo",
        description: "Filtro de aceite de alta filtración para motos de 100cc a 1000cc. Retiene partículas metálicas y protege el motor entre cambios de aceite. Referencia verificable antes del envío para asegurar la compatibilidad.",
        mrp: 18,
        price: 11.90,
        images: [part_oil_filter],
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        category: "Motor",
        rating: dummyRatingsData,
        createdAt: 'Sat Jul 27 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 27 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_4",
        name: "Filtro de aire deportivo",
        description: "Filtro de aire lavable y reutilizable que mejora el flujo de admisión sin sacrificar la protección del motor. Ideal para motos de calle y uso mixto. Incluye guía de limpieza y mantenimiento.",
        mrp: 35,
        price: 24.90,
        images: [part_air_filter],
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        category: "Motor",
        rating: dummyRatingsData,
        createdAt: 'Sat Jul 26 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 26 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_5",
        name: "Carburador Keihin",
        description: "Carburador Keihin de alto desempeño para motores de 125cc a 250cc. Mejora la mezcla aire-combustible y la respuesta del acelerador. Recomendado para reemplazos y puestas a punto en taller.",
        mrp: 110,
        price: 84.90,
        images: [part_carburetor, part_engine],
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        category: "Motor",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 25 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 25 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_6",
        name: "Batería 12V para moto",
        description: "Batería de 12V sellada y libre de mantenimiento para motos, scooters y cuatrimotos. Entrega arranque confiable en climas cálidos y fríos. Incluye terminales y protección anticorrosión.",
        mrp: 95,
        price: 69.90,
        images: [part_battery],
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        category: "Eléctrico",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 25 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 25 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_7",
        name: "Faro LED delantero",
        description: "Faro LED universal con alta luminosidad y bajo consumo. Mejora la visibilidad nocturna y el look de tu moto. Instalación plug and play en la mayoría de modelos de 12V.",
        mrp: 65,
        price: 44.90,
        images: [part_headlight],
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        category: "Eléctrico",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 24 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 24 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_8",
        name: "Espejo retrovisor universal",
        description: "Par de espejos retrovisores con base universal y brazo ajustable. Visión amplia y estable para ciudad y carretera. Compatible con motos, scooters y mototaxis.",
        mrp: 30,
        price: 19.90,
        images: [part_mirror],
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        category: "Accesorios",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 23 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 23 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_9",
        name: "Amortiguador trasero",
        description: "Amortiguador trasero reforzado para motos de trabajo y uso diario. Mejora la estabilidad y absorbe los baches de la ciudad. Recomendado para reemplazo directo con medidas originales.",
        mrp: 160,
        price: 119.90,
        images: [part_shock, part_fork],
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        category: "Suspensión",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 22 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 22 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_10",
        name: "Kit de arrastre y piñones",
        description: "Kit completo de arrastre con cadena, piñón de salida y catalina. Fabricado para soportar el uso intensivo en motos de reparto y trabajo. Incluye eslabón de unión y guía de instalación.",
        mrp: 85,
        price: 59.90,
        images: [part_sprockets, part_chain],
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        category: "Transmisión",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 21 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 21 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_11",
        name: "Bloque motor completo",
        description: "Bloque motor reconstruido y probado para motos de 125cc a 200cc. Incluye culata y componentes internos revisados. Ideal para talleres que buscan una base confiable para reparaciones.",
        mrp: 320,
        price: 249.90,
        images: [part_engine, part_carburetor],
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        category: "Motor",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 20 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 20 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_12",
        name: "Bujías NGK",
        description: "Bujías NGK originales para motos de cuatro tiempos. Mejoran el arranque, la respuesta del motor y el consumo de combustible. Presentación individual o por caja para talleres.",
        mrp: 25,
        price: 14.90,
        images: [part_spark_plug],
        storeId: "seller_1",
        inStock: true,
        stock: 10,
        store: dummyStoreData,
        category: "Motor",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)',
    }
];

export const ourSpecsData = [
    { title: "Entrega en Guárico y Aragua", description: "Llevamos tu pedido a San Juan de los Morros, La Villa, Cagua, Maracay y zonas cercanas. Coordinamos contigo el día y el punto de entrega.", icon: SendIcon, accent: '#d53a02' },
    { title: "Garantía de compatibilidad", description: "Verifica la referencia de tu moto y recibe asesoría para elegir el repuesto correcto antes de comprar.", icon: ClockFadingIcon, accent: '#070707' },
    { title: "Soporte técnico 24/7", description: "Nuestro equipo de mecánicos te ayuda a resolver dudas antes y después de tu compra.", icon: HeadsetIcon, accent: '#8d8d8c' }
]

export const addressDummyData = {
    id: "addr_1",
    userId: "user_1",
    name: "Carlos Mendoza",
    email: "carlos@fiomec.com",
    street: "Av. Bolívar, Sector Centro",
    city: "San Juan de los Morros",
    state: "Guárico",
    zip: "2301",
    country: "Venezuela",
    phone: "+58 412 000 0000",
    createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)',
}

export const couponDummyData = [
    { code: "MOTO20", description: "20% de descuento en tu primer pedido de repuestos", discount: 20, forNewUser: true, forMember: false, isPublic: false, expiresAt: "2026-12-31T00:00:00.000Z", createdAt: "2025-08-22T08:35:31.183Z" },
    { code: "NEW10", description: "10% de descuento para nuevos usuarios", discount: 10, forNewUser: true, forMember: false, isPublic: false, expiresAt: "2026-12-31T00:00:00.000Z", createdAt: "2025-08-22T08:35:50.653Z" },
    { code: "OFF20", description: "20% de descuento para todos los usuarios", discount: 20, forNewUser: false, forMember: false, isPublic: false, expiresAt: "2026-12-31T00:00:00.000Z", createdAt: "2025-08-22T08:42:00.811Z" },
    { code: "OFF10", description: "10% de descuento para todos los usuarios", discount: 10, forNewUser: false, forMember: false, isPublic: false, expiresAt: "2026-12-31T00:00:00.000Z", createdAt: "2025-08-22T08:42:21.279Z" },
    { code: "PLUS10", description: "20% de descuento para miembros", discount: 10, forNewUser: false, forMember: true, isPublic: false, expiresAt: "2027-03-06T00:00:00.000Z", createdAt: "2025-08-22T11:38:20.194Z" }
]

export const dummyUserData = {
    id: "user_31dQbH27HVtovbs13X2cmqefddM",
    name: "Carlos Mendoza",
    email: "carlos@fiomec.com",
    image: gs_logo,
    cart: {}
}

export const orderDummyData = [
    {
        id: "cmemm75h5001jtat89016h1p3",
        total: 214.2,
        status: "DELIVERED",
        userId: "user_31dQbH27HVtovbs13X2cmqefddM",
        storeId: "cmemkqnzm000htat8u7n8cpte",
        addressId: "cmemm6g95001ftat8omv9b883",
        isPaid: false,
        paymentMethod: "COD",
        createdAt: "2025-08-22T09:15:03.929Z",
        updatedAt: "2025-08-22T09:15:50.723Z",
        isCouponUsed: true,
        coupon: dummyRatingsData[2],
        orderItems: [
            { orderId: "cmemm75h5001jtat89016h1p3", productId: "cmemlydnx0017tat8h3rg92hz", quantity: 1, price: 89, product: productDummyData[0], },
            { orderId: "cmemm75h5001jtat89016h1p3", productId: "cmemlxgnk0015tat84qm8si5v", quantity: 1, price: 149, product: productDummyData[1], }
        ],
        address: addressDummyData,
        user: dummyUserData
    },
    {
        id: "cmemm6jv7001htat8vmm3gxaf",
        total: 421.6,
        status: "DELIVERED",
        userId: "user_31dQbH27HVtovbs13X2cmqefddM",
        storeId: "cmemkqnzm000htat8u7n8cpte",
        addressId: "cmemm6g95001ftat8omv9b883",
        isPaid: false,
        paymentMethod: "COD",
        createdAt: "2025-08-22T09:14:35.923Z",
        updatedAt: "2025-08-22T09:15:52.535Z",
        isCouponUsed: true,
        coupon: couponDummyData[0],
        orderItems: [
            { orderId: "cmemm6jv7001htat8vmm3gxaf", productId: "cmemm1f3y001dtat8liccisar", quantity: 1, price: 229, product: productDummyData[2], },
            { orderId: "cmemm6jv7001htat8vmm3gxaf", productId: "cmemm0nh2001btat8glfvhry1", quantity: 1, price: 99, product: productDummyData[3], },
            { orderId: "cmemm6jv7001htat8vmm3gxaf", productId: "cmemlz8640019tat8kz7emqca", quantity: 1, price: 199, product: productDummyData[4], }
        ],
        address: addressDummyData,
        user: dummyUserData
    }
]

export const storesDummyData = [
    {
        id: "cmemkb98v0001tat8r1hiyxhn",
        userId: "user_31dOriXqC4TATvc0brIhlYbwwc5",
        name: "Moto Repuestos El Rayo",
        description: "Taller y tienda de repuestos para motos en San Juan de los Morros. Frenos, filtros, transmisión y accesorios para el uso diario.",
        username: "elrayo",
        address: "Av. Bolívar, Sector Centro, San Juan de los Morros, Guárico, Venezuela",
        status: "approved",
        isActive: true,
        logo: store_moto,
        email: "ventas@elrayo.com",
        contact: "+58 412 000 0000",
        createdAt: "2025-08-22T08:22:16.189Z",
        updatedAt: "2025-08-22T08:22:44.273Z",
        user: dummyUserData,
    },
    {
        id: "cmemkqnzm000htat8u7n8cpte",
        userId: "user_31dQbH27HVtovbs13X2cmqefddM",
        name: "FIOMEC Repuestos",
        description: "FIOMEC es tu tienda de repuestos y accesorios para motos en San Juan de los Morros, Guárico. Trabajamos con frenos, filtros, transmisión, suspensión y componentes eléctricos.",
        username: "fiomec",
        address: "Av. Bolívar, Sector Centro, San Juan de los Morros, Guárico, Venezuela",
        status: "approved",
        isActive: true,
        logo: part_engine,
        email: "ventas@fiomec.com",
        contact: "+58 412 000 0000",
        createdAt: "2025-08-22T08:34:15.155Z",
        updatedAt: "2025-08-22T08:34:47.162Z",
        user: dummyUserData,
    }
]

export const dummyAdminDashboardData = {
    "orders": 6,
    "stores": 2,
    "products": 12,
    "revenue": "959.10",
    "allOrders": [
        { "createdAt": "2025-08-20T08:46:58.239Z", "total": 145.6 },
        { "createdAt": "2025-08-22T08:46:21.818Z", "total": 97.2 },
        { "createdAt": "2025-08-22T08:45:59.587Z", "total": 54.4 },
        { "createdAt": "2025-08-23T09:15:03.929Z", "total": 214.2 },
        { "createdAt": "2025-08-23T09:14:35.923Z", "total": 421.6 },
        { "createdAt": "2025-08-23T11:44:29.713Z", "total": 26.1 },
        { "createdAt": "2025-08-24T09:15:03.929Z", "total": 214.2 },
        { "createdAt": "2025-08-24T09:14:35.923Z", "total": 421.6 },
        { "createdAt": "2025-08-24T11:44:29.713Z", "total": 26.1 },
        { "createdAt": "2025-08-24T11:56:29.713Z", "total": 36.1 },
        { "createdAt": "2025-08-25T11:44:29.713Z", "total": 26.1 },
        { "createdAt": "2025-08-25T09:15:03.929Z", "total": 214.2 },
        { "createdAt": "2025-08-25T09:14:35.923Z", "total": 421.6 },
        { "createdAt": "2025-08-25T11:44:29.713Z", "total": 26.1 },
        { "createdAt": "2025-08-25T11:56:29.713Z", "total": 36.1 },
        { "createdAt": "2025-08-25T11:30:29.713Z", "total": 110.1 }
    ]
}

export const dummyStoreDashboardData = {
    "ratings": dummyRatingsData,
    "totalOrders": 2,
    "totalEarnings": 636,
    "totalProducts": 5
}
