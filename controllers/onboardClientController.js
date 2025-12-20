const OnboardClient = require("../models/onboardClientModel");

exports.createOnboardClient = async (req, res) => {
    try {
        const {
            package_id,
            project_duration,
            total_payment_receivable,
            payment_type,
            start_date,
            duration_of_emi,
            down_payment,
            seller_id,
            client_id,
            gst,
            client_gst,
            cgst, sgst, gstTotal, topay
        } = req.body;

        if (!package_id || !project_duration || !total_payment_receivable || !payment_type || !seller_id || !client_id) {
            return res.status(400).json({ message: "Required fields missing!" });
        }

        const result = await OnboardClient.create({
            package_id,
            project_duration,
            total_payment_receivable,
            payment_type,
            start_date: start_date || null,
            duration_of_emi: duration_of_emi || null,
            down_payment: down_payment || null,
            seller_id,
            client_id,
            gst: gst || false,
            client_gst: client_gst,
            topay: topay,
            cgst: cgst,
            sgst: sgst,
            gstTotal: gstTotal
        });

        res.status(201).json({
            message: "Onboard client created successfully",
            onboardClientId: result.insertId
        });

    } catch (err) {
        console.error(err);


        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.json({
                success: false,
                message: "Invalid seller_id or client_id. User not found."
            });
        }
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

exports.getOnboardClients = async (req, res) => {
    try {
        const { page, limit, search } = req.query;

        const hasPagination = page && limit;
        const hasSearch = search && search.trim() !== "";

        const result = await OnboardClient.findAll({
            page: hasPagination ? parseInt(page) : null,
            limit: hasPagination ? parseInt(limit) : null,
            search: hasSearch ? search : null
        });

        res.json(result);

    } catch (err) {
        res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};



exports.getOnboardClientById = async (req, res) => {
    try {
        const { id } = req.params;

        const client = await OnboardClient.findById(id);

        if (!client) return res.status(404).json({ message: "Onboard client not found" });

        res.json(client);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

exports.updateOnboardClient = async (req, res) => {
    try {
        const { id } = req.params;

        await OnboardClient.update(id, req.body);

        res.json({ message: "Onboard client updated successfully" });

    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

exports.deleteOnboardClient = async (req, res) => {
    try {
        const { id } = req.params;

        await OnboardClient.delete(id);

        res.json({ message: "Onboard client deleted successfully" });

    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};
