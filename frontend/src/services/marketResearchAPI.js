import axios from 'axios';
import Cookies from 'js-cookie';
const API_BASE_URL = 'http://localhost:5002/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const marketResearchAPI = {
    addCompany: async (companyData) => {
      try {

        const id = Cookies.get('person_id');
        const data = { ...companyData, created_by: id, };
        console.log("ALOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO: ", data);
        const response = await api.post('/marketResearch/companies', data);
        return response.data; // returns the saved company
      } catch (error) {
        console.error('Error adding/updating company:', error);
        throw error;
      }
    },
    getCompanies: async () => {
      try {

        const id = Cookies.get('person_id');
        const response = await api.get(`/marketResearch/companies?created_by=${id}`);
        return response.data;
      } catch (error) {
        console.error('Error getting companies:', error);
        throw error;
      }
    },
    deleteCompany: async (id) => {
      try {
        const response = await api.delete(`/marketResearch/companies`, { data: { id } });
        return response.data;
      } catch (error) {
        console.error('Error deleting company:', error);
        throw error;
      }
    },
    updateCompany: async (id, updateData) => {  
        try {
            const data = { id, ...updateData };
            console.log("Data: ", data);
          // Send the update payload without the id, since id is in the URL
          const response = await api.post(`/marketResearch/companies`, data);
          return response.data;
        } catch (error) {
          console.error('Error updating company:', error);
          throw error;
        }
      }
      ,
      getCompany: async (id) => {
        try {
          const response = await api.get(`/marketResearch/companies/${id}`);
          return response.data;
        } catch (error) {
          console.error('Error getting company:', error);
          throw error;
        }
      },
      getCompaniesVisits: async () => {
        try {
          console.log("id:ana henaaaaa");
          const id = Cookies.get('person_id');
          const response = await api.get(`/marketResearch/companies/visits?created_by=${id}`);
          return response.data;
        } catch (error) {
          console.error('Error getting companies visits:', error);
          throw error;
        }
      },
      createFollowUp: async (companyId, followUpData) => {
        try {
          const id = Cookies.get('person_id');
          const data = { 
            ...followUpData, 
            companyId,
            created_by: id,
            timestamp: new Date().toISOString()
          };
          console.log("Creating follow-up with data:", data);
          
          // Since there's no dedicated follow-up endpoint for companies, we'll update the company with the new follow-up
          // First get the current company data
          const currentCompany = await marketResearchAPI.getCompany(companyId);
          
          // Add the new follow-up to the existing follow-ups array
          const updatedFollowups = [
            ...(currentCompany.followups || []),
            data
          ];
          
          // Update the company with the new follow-up
          const response = await marketResearchAPI.updateCompany(companyId, {
            followups: updatedFollowups
          });
          
          return response;
        } catch (error) {
          console.error('Error creating follow-up:', error);
          throw error;
        }
      }
  };
export default marketResearchAPI;