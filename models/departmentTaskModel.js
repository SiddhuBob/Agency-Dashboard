const db = require('../config/db');

const DepartmentTask = {

    // CREATE
    create: async (data) => {
        const {
            package_id,
            status = 'pending',
            team_leader_id,
            team_ids,
            assign_status = 'pending'
        } = data;

        const [result] = await db.execute(
            `INSERT INTO department_task 
       (package_id, status, team_leader_id, team_ids, assign_status)
       VALUES (?, ?, ?, ?, ?)`,
            [
                package_id,
                status,
                team_leader_id,
                team_ids ? JSON.stringify(team_ids) : null,
                assign_status
            ]
        );

        return result.insertId;
    },

    // FETCH ALL
    // FETCH ALL WITH DEPARTMENTS
    getAll: async () => {
        const [rows] = await db.execute(`
      SELECT 
        dt.id,
        dt.status,
        dt.assign_status,
        dt.created_at,
  
        -- Package info
        p.id AS package_id,
        p.title AS package_name,
  
        -- Team leader
        tl.id AS team_leader_id,
        tl.name AS team_leader_name,
        tl.email AS team_leader_email,
  
        -- Onboard client
        oc.id AS onboard_id,
        oc.business_name,
        oc.department_ids,
  
        -- Client user
        cu.id AS client_id,
        cu.name AS client_name,
        cu.email AS client_email,
  
        -- Seller user
        su.id AS seller_id,
        su.name AS seller_name,
        su.email AS seller_email,
  
        -- Department info (MULTIPLE)
        GROUP_CONCAT(d.name) AS department_names,
        GROUP_CONCAT(d.id) AS department_ids_list
  
      FROM department_task dt
  
      LEFT JOIN packages p ON p.id = dt.package_id
      LEFT JOIN users tl ON tl.id = dt.team_leader_id
      LEFT JOIN onboard_clients oc ON oc.id = dt.onboard_id
      LEFT JOIN users cu ON cu.id = oc.client_id
      LEFT JOIN users su ON su.id = oc.seller_id
  
      -- department via JSON
      LEFT JOIN department d
        ON JSON_CONTAINS(oc.department_ids, CAST(d.id AS JSON))
  
      GROUP BY dt.id
      ORDER BY dt.id DESC
    `);

        return rows;
    },

    // FETCH BY ID
    getById: async (id) => {
        const [rows] = await db.execute(`
          SELECT 
            dt.id,
            dt.status,
            dt.assign_status,
            dt.created_at,
      
            -- Package info
            p.id AS package_id,
            p.title AS package_name,
      
            -- Team leader
            tl.id AS team_leader_id,
            tl.name AS team_leader_name,
            tl.email AS team_leader_email,
            tl.type AS team_leader_department_id,
      
            -- Team leader department
            td.id AS team_leader_department_id,
            td.name AS team_leader_department_name,
      
            -- Onboard client
            oc.id AS onboard_id,
            oc.business_name,
            oc.department_ids,
      
            -- Client user
            cu.id AS client_id,
            cu.name AS client_name,
            cu.email AS client_email,
      
            -- Seller user
            su.id AS seller_id,
            su.name AS seller_name,
            su.email AS seller_email,
      
            -- Client departments (MULTIPLE)
            GROUP_CONCAT(d.name) AS department_names,
            GROUP_CONCAT(d.id) AS department_ids_list
      
          FROM department_task dt
      
          LEFT JOIN packages p ON p.id = dt.package_id
          LEFT JOIN users tl ON tl.id = dt.team_leader_id
      
          -- Team leader department
          LEFT JOIN department td ON td.id = tl.type
      
          LEFT JOIN onboard_clients oc ON oc.id = dt.onboard_id
          LEFT JOIN users cu ON cu.id = oc.client_id
          LEFT JOIN users su ON su.id = oc.seller_id
      
          -- Client departments
          LEFT JOIN department d
            ON JSON_CONTAINS(oc.department_ids, CAST(d.id AS JSON))
      
          WHERE dt.id = ?
      
          GROUP BY dt.id
          LIMIT 1
        `, [id]);
      
        if (!rows.length) return null;
      
        const row = rows[0];
      
        return {
          id: row.id,
          status: row.status,
          assign_status: row.assign_status,
          created_at: row.created_at,
      
          package: {
            id: row.package_id,
            name: row.package_name
          },
      
          onboard: {
            id: row.onboard_id,
            business_name: row.business_name,
            departments: row.department_names
              ? row.department_names.split(',')
              : []
          },
      
          teamLeader: {
            id: row.team_leader_id,
            name: row.team_leader_name,
            email: row.team_leader_email,
            department: {
              id: row.team_leader_department_id,
              name: row.team_leader_department_name
            }
          },
      
          client: {
            id: row.client_id,
            name: row.client_name,
            email: row.client_email
          },
      
          salesPerson: {
            id: row.seller_id,
            name: row.seller_name,
            email: row.seller_email
          }
        };
      },
      


    // UPDATE
    update: async (id, data) => {
        const {
            status,
            team_leader_id,
            team_ids,
            assign_status
        } = data;

        const [result] = await db.execute(
            `UPDATE department_task 
       SET status = ?, 
           team_leader_id = ?, 
           team_ids = ?, 
           assign_status = ?
       WHERE id = ?`,
            [
                status,
                team_leader_id,
                team_ids ? JSON.stringify(team_ids) : null,
                assign_status,
                id
            ]
        );

        return result.affectedRows;
    },

    // DELETE
    delete: async (id) => {
        const [result] = await db.execute(
            `DELETE FROM department_task WHERE id = ?`,
            [id]
        );
        return result.affectedRows;
    },


    createTasksByOnboardClient: async (onboardClientId) => {
        // 1️⃣ Get onboard client data
        const [onboardRows] = await db.execute(
            `SELECT package_id, department_ids
         FROM onboard_clients
         WHERE id = ?`,
            [onboardClientId]
        );

        if (!onboardRows.length) {
            throw new Error("Onboard client not found");
        }

        const { package_id, department_ids } = onboardRows[0];

        // Parse JSON safely
        const departmentIds = Array.isArray(department_ids)
            ? department_ids
            : JSON.parse(department_ids);

        if (!departmentIds.length) {
            throw new Error("No departments assigned");
        }
        console.log("departmentIds", departmentIds)
        // 2️⃣ Get team leaders for those departments
        const placeholders = departmentIds.map(() => "?").join(",");
        console.log("placeholders", placeholders)
        const [teamLeaders] = await db.execute(
            `
            SELECT id
            FROM users
            WHERE role = 'team_leader'
            AND type IN (${placeholders})
            `,
            departmentIds
        );

        if (!teamLeaders.length) {
            throw new Error("No team leaders found for departments");
        }

        // 3️⃣ Prepare department_task rows (ONE PER TEAM LEADER)
        const values = teamLeaders.map(leader => ([
            onboardClientId,     // onboard_id
            package_id,          // package_id
            "pending",           // status
            leader.id,           // team_leader_id
            null,                // team_ids
            "pending"            // assign_status
        ]));

        // 4️⃣ Bulk insert
        await db.query(
            `
        INSERT INTO department_task
        (onboard_id, package_id, status, team_leader_id, team_ids, assign_status)
        VALUES ?
        `,
            [values]
        );

        return {
            success: true,
            createdTasks: values.length
        };
    },
};

module.exports = DepartmentTask;
