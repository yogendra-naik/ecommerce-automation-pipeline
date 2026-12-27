import '../src/config/env.js';
import { connectDB, closeDB } from '../src/config/db.js';
import Category from '../src/models/Category.js';
import Product from '../src/models/Product.js';

const CATEGORIES = [
    {
        name: 'Electronics',
        description: 'Headphones, keyboards, monitors, and everyday tech essentials.',
    },
    {
        name: 'Accessories',
        description: 'Cables, hubs, stands, sleeves, and portable gear.',
    },
    {
        name: 'Clothing',
        description: 'Comfortable everyday apparel and outerwear.',
    },
    {
        name: 'Home & Workspace',
        description: 'Desk lamps, organizers, mugs, and ergonomic home office gear.',
    },
];

const PRODUCTS = [
    // Electronics (5)
    {
        name: 'CloudSound ANC Wireless Headphones',
        description: 'Active noise-cancelling over-ear headphones with 40-hour battery life and USB-C fast charging.',
        price: 179.99,
        discount_percentage: 10,
        stock_quantity: 35,
        category: 'Electronics',
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'KeyCraft 75% Mechanical Keyboard',
        description: 'Hot-swappable wireless mechanical keyboard with tactile switches and aluminum frame.',
        price: 129.0,
        discount_percentage: 0,
        stock_quantity: 28,
        category: 'Electronics',
        image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'AeroMouse Pro Ergonomic Wireless Mouse',
        description: 'Precision optical wireless mouse with quiet clicks and multi-device Bluetooth pairing.',
        price: 59.99,
        discount_percentage: 5,
        stock_quantity: 50,
        category: 'Electronics',
        image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'UltraView 27" 4K IPS Monitor',
        description: 'Color-accurate 4K UHD display with USB-C 65W power delivery and ultra-thin bezels.',
        price: 399.0,
        discount_percentage: 12,
        stock_quantity: 14,
        category: 'Electronics',
        image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'PulseMini Portable Bluetooth Speaker',
        description: 'IPX7 waterproof portable speaker with rich 360-degree sound and 16-hour playtime.',
        price: 49.5,
        discount_percentage: 0,
        stock_quantity: 42,
        category: 'Electronics',
        image_url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
    },

    // Accessories (5)
    {
        name: 'USB-C 8-in-1 Multiport Hub',
        description: 'Aluminum USB-C hub with 4K HDMI, 100W PD pass-through, SD/TF card reader, and Gigabit Ethernet.',
        price: 44.99,
        discount_percentage: 0,
        stock_quantity: 60,
        category: 'Accessories',
        image_url: 'https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Minimalist Leather Laptop Sleeve (14")',
        description: 'Slim water-resistant sleeve with microfiber lining and magnetic closure.',
        price: 39.0,
        discount_percentage: 10,
        stock_quantity: 40,
        category: 'Accessories',
        image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'VoltPack 20000mAh Power Bank',
        description: 'High-capacity portable charger with dual USB-C PD 45W outputs and LED percentage display.',
        price: 54.99,
        discount_percentage: 0,
        stock_quantity: 45,
        category: 'Accessories',
        image_url: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'MagStand Aluminum Laptop Riser',
        description: 'Foldable anodized aluminum laptop stand for improved posture and airflow.',
        price: 34.99,
        discount_percentage: 0,
        stock_quantity: 55,
        category: 'Accessories',
        image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Braided USB-C to USB-C Cable (2m)',
        description: 'Durable nylon-braided 100W fast charging and data transfer cable.',
        price: 16.99,
        discount_percentage: 0,
        stock_quantity: 120,
        category: 'Accessories',
        image_url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80',
    },

    // Clothing (5)
    {
        name: 'Heavyweight Organic Cotton Hoodie',
        description: '400gsm brushed fleece hoodie with relaxed fit and double-lined hood.',
        price: 68.0,
        discount_percentage: 15,
        stock_quantity: 38,
        category: 'Clothing',
        image_url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Essential Crewneck T-Shirt',
        description: 'Soft combed ring-spun cotton tee tailored for everyday wear.',
        price: 24.0,
        discount_percentage: 0,
        stock_quantity: 85,
        category: 'Clothing',
        image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'All-Weather Commuter Windbreaker',
        description: 'Lightweight water-repellent shell jacket with zippered pockets and packable hood.',
        price: 94.0,
        discount_percentage: 10,
        stock_quantity: 22,
        category: 'Clothing',
        image_url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Stretch Chino Everyday Pants',
        description: 'Tapered-fit stretch cotton chinos built for comfort at the desk or on the move.',
        price: 62.0,
        discount_percentage: 0,
        stock_quantity: 30,
        category: 'Clothing',
        image_url: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Merino Wool Everyday Beanie',
        description: 'Breathable, itch-free merino wool knit beanie for cool mornings.',
        price: 28.0,
        discount_percentage: 0,
        stock_quantity: 64,
        category: 'Clothing',
        image_url: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=800&q=80',
    },

    // Home & Workspace (5)
    {
        name: 'Halo LED Architect Desk Lamp',
        description: 'Stepless dimming and adjustable color temperature with clamp mount for clutter-free desks.',
        price: 58.0,
        discount_percentage: 8,
        stock_quantity: 27,
        category: 'Home & Workspace',
        image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Wool Felt & Leather Desk Mat',
        description: 'Large 90x40cm desk pad that protects your surface and frames your keyboard and mouse.',
        price: 32.0,
        discount_percentage: 0,
        stock_quantity: 48,
        category: 'Home & Workspace',
        image_url: 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Insulated Matte Ceramic Coffee Mug',
        description: '12oz double-wall insulated ceramic mug that keeps drinks hot for hours.',
        price: 26.0,
        discount_percentage: 0,
        stock_quantity: 70,
        category: 'Home & Workspace',
        image_url: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Walnut Monitor & Desk Shelf',
        description: 'Solid walnut monitor riser with built-in storage space for notebooks and accessories.',
        price: 89.0,
        discount_percentage: 10,
        stock_quantity: 18,
        category: 'Home & Workspace',
        image_url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80',
    },
    {
        name: 'Ergonomic Mesh Task Chair',
        description: 'Breathable mesh backrest with adjustable lumbar support and 3D armrests.',
        price: 249.0,
        discount_percentage: 15,
        stock_quantity: 12,
        category: 'Home & Workspace',
        image_url: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=800&q=80',
    },
];

async function seed() {
    try {
        await connectDB();

        let categoriesInserted = 0;
        let categoriesSkipped = 0;
        const categoryMap = new Map();

        for (const cat of CATEGORIES) {
            let existing = await Category.findOne({ name: cat.name });
            if (!existing) {
                existing = await Category.create(cat);
                categoriesInserted += 1;
            } else {
                categoriesSkipped += 1;
            }
            categoryMap.set(cat.name, existing._id);
        }

        let productsInserted = 0;
        let productsSkipped = 0;

        for (const item of PRODUCTS) {
            const existing = await Product.findOne({ name: item.name });
            if (!existing) {
                await Product.create({
                    name: item.name,
                    description: item.description,
                    price: item.price,
                    discount_percentage: item.discount_percentage,
                    stock_quantity: item.stock_quantity,
                    category_id: categoryMap.get(item.category),
                    image_url: item.image_url,
                    is_active: true,
                });
                productsInserted += 1;
            } else {
                productsSkipped += 1;
            }
        }

        console.log(
            `Seed complete: Categories (${categoriesInserted} inserted, ${categoriesSkipped} skipped), Products (${productsInserted} inserted, ${productsSkipped} skipped)`
        );
    } catch (err) {
        console.error('Seed failed:', err.message);
        process.exitCode = 1;
    } finally {
        await closeDB();
    }
}

seed();
