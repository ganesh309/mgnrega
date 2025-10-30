import express from "express";
import axios from "axios";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.API_KEY || "579b464db66ec23bdd00000126e0900371f246587c94bcbc821e084c";

// Get all states
app.get("/api/states", async (req, res) => {
  try {
    const response = await axios.get(
      `https://api.data.gov.in/resource/ee03643a-ee4c-48c2-ac30-9f2ff26ab722?api-key=${API_KEY}&format=json&limit=1000&filters[fin_year]=2024-2025&fields=state_name&distinct=state_name`
    );
    const states = [...new Set(response.data.records.map(record => record.state_name))];
    res.json(states);
  } catch (error) {
    console.error("Error fetching states:", error);
    res.status(500).json({ error: "Failed to fetch states" });
  }
});

// Get districts by state
app.get("/api/districts/:state", async (req, res) => {
  const { state } = req.params;
  try {
    const response = await axios.get(
      `https://api.data.gov.in/resource/ee03643a-ee4c-48c2-ac30-9f2ff26ab722?api-key=${API_KEY}&format=json&limit=1000&filters[state_name]=${encodeURIComponent(state)}&fields=district_name&distinct=district_name`
    );
    const districts = [...new Set(response.data.records.map(record => record.district_name))];
    res.json(districts);
  } catch (error) {
    console.error(`Error fetching districts for ${state}:`, error);
    res.status(500).json({ error: "Failed to fetch districts" });
  }
});

// Get MGNREGA data by state and district
app.get("/api/mgnrega-data", async (req, res) => {
  const { state, district, year = "2024-2025" } = req.query;
  
  if (!state || !district) {
    return res.status(400).json({ error: "State and district are required" });
  }

  try {
    // Define all the fields we want to fetch
    const fields = [
      'fin_year', 'month', 'state_code', 'state_name', 'district_code', 'district_name',
      'approved_labour_budget', 'average_wage_rate_per_day_per_person', 
      'average_days_of_employment_provided_per_household', 'differently_abled_persons_worked',
      'material_and_skilled_wages', 'no_of_completed_works', 'no_of_gps_with_nil_exp',
      'no_of_ongoing_works', 'persondays_of_central_liability_so_far', 'sc_persondays',
      'sc_workers_against_active_workers', 'st_persondays', 'st_workers_against_active_workers',
      'total_adm_expenditure', 'total_exp', 'total_households_worked', 'total_individuals_worked',
      'total_no_of_active_job_cards', 'total_no_of_active_workers', 
      'total_no_of_hhs_completed_100_days_of_wage_employment', 'total_no_of_job_cards_issued',
      'total_no_of_workers', 'total_no_of_works_takenup', 'wages', 'women_persondays',
      'percent_of_category_b_works', 'percent_of_expenditure_on_agriculture_allied_works',
      'percent_of_nrm_expenditure', 'percentage_payments_gererated_within_15_days', 'remarks'
    ];

    const response = await axios.get(
      `https://api.data.gov.in/resource/ee03643a-ee4c-48c2-ac30-9f2ff26ab722?api-key=${API_KEY}&format=json&limit=1000&filters[state_name]=${encodeURIComponent(state)}&filters[district_name]=${encodeURIComponent(district)}&filters[fin_year]=${year}&fields=${fields.join(',')}`
    );
    
    if (!response.data.records || response.data.records.length === 0) {
      return res.status(404).json({ error: "No data found for the selected criteria" });
    }
    
    // Process the data to ensure all fields are present and properly formatted
    const processedData = response.data.records.map(record => {
      const processed = {};
      fields.forEach(field => {
        // Convert field names to match the API response format if needed
        const apiField = field.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('_');
        processed[field] = record[apiField] || record[field] || null;
      });
      return processed;
    });
    
    // Return the processed data
    res.json({
      summary: processedData[0], // First record as summary
      monthlyData: processedData,
      fields: fields // Include field list for reference
    });
  } catch (error) {
    console.error("Error fetching MGNREGA data:", error);
    res.status(500).json({ error: "Failed to fetch MGNREGA data" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));