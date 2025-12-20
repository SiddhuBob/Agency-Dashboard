const db = require("../config/db");

const OnboardClient = {
    create: async (data) => {
        const sql = `
            INSERT INTO onboard_clients 
            (package_id, project_duration, total_payment_receivable, payment_type, start_date, duration_of_emi, down_payment, seller_id, client_id, gst, client_gst, cgst, sgst, gstTotal, topay) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const params = [
            data.package_id,
            data.project_duration,
            data.total_payment_receivable,
            data.payment_type,
            data.start_date,
            data.duration_of_emi || null,  // handle undefined
            data.down_payment || null,     // handle undefined
            data.seller_id,
            data.client_id,
            data.gst || false,             // default to false if undefined
            data.client_gst || null,       // handle undefined
            data.cgst || 0,
            data.sgst || 0,
            data.gstTotal || 0,
            data.topay
        ];

        const [result] = await db.execute(sql, params);
        return result;
    },

    findAll: async ({ page, limit }) => {

        const formatRows = (rows) =>
            rows.map(row => ({
                ...row,
                packageData:
                    typeof row.packageData === "string"
                        ? JSON.parse(row.packageData)
                        : row.packageData,
                sellerData:
                    typeof row.sellerData === "string"
                        ? JSON.parse(row.sellerData)
                        : row.sellerData,
                clientData:
                    typeof row.clientData === "string"
                        ? JSON.parse(row.clientData)
                        : row.clientData,
            }));
    
        const baseSelect = `
            SELECT 
                oc.*,
                JSON_OBJECT(
                    'id', p.id,
                    'title', p.title,
                    'slug', p.slug,
                    'short_description', p.short_description,
                    'description', p.description,
                    'price', p.price,
                    'discount_price', p.discount_price,
                    'features', p.features,
                    'offer', p.offer,
                    'image', p.image
                ) AS packageData,
                JSON_OBJECT(
                    'id', u.id,
                    'name', u.name,
                    'email', u.email,
                    'phone', u.phone,
                    'role', u.role
                ) AS sellerData,
                JSON_OBJECT(
                    'id', c.id,
                    'name', c.name,
                    'email', c.email,
                    'phone', c.phone
                ) AS clientData
            FROM onboard_clients oc
            LEFT JOIN packages p ON oc.package_id = p.id
            LEFT JOIN users u ON oc.seller_id = u.id
            LEFT JOIN users c ON oc.client_id = c.id
        `;
    
        const pageNum = page ? parseInt(page, 10) : 1;
        const limitNum = limit ? parseInt(limit, 10) : 10;
        const offset = (pageNum - 1) * limitNum;
    
        // Inline LIMIT and OFFSET as numbers
        const [rows] = await db.execute(
            `${baseSelect} ORDER BY oc.id DESC LIMIT ${limitNum} OFFSET ${offset}`
        );
    
        const [countResult] = await db.execute(
            `SELECT COUNT(*) AS total FROM onboard_clients`
        );
    
        return {
            total: countResult[0].total,
            page: pageNum,
            limit: limitNum,
            clients: formatRows(rows),
        };
    },
     
    

    findById: async (id) => {
        const [rows] = await db.execute(`
            SELECT oc.*, p.title AS package_title 
            FROM onboard_clients oc
            LEFT JOIN packages p ON oc.package_id = p.id
            WHERE oc.id = ?
        `, [id]);

        return rows[0];
    },

    update: async (id, data) => {
        const sql = `
            UPDATE onboard_clients SET 
                package_id = ?, 
                project_duration = ?, 
                total_payment_receivable = ?, 
                payment_type = ?, 
                start_date = ?, 
                duration_of_emi = ?, 
                down_payment = ?, 
                seller_id = ?
            WHERE id = ?
        `;

        const params = [
            data.package_id,
            data.project_duration,
            data.total_payment_receivable,
            data.payment_type,
            data.start_date,
            data.duration_of_emi,
            data.down_payment,
            data.seller_id,
            id,
        ];

        const [result] = await db.execute(sql, params);
        return result;
    },

    delete: async (id) => {
        const [result] = await db.execute("DELETE FROM onboard_clients WHERE id = ?", [id]);
        return result;
    }
};

module.exports = OnboardClient;
