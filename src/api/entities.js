import { db } from "./client";


export const Lead = db.entities.Lead;

export const Client = db.entities.Client;

export const Project = db.entities.Project;

export const Invoice = db.entities.Invoice;

export const Expense = db.entities.Expense;

export const ChangeOrder = db.entities.ChangeOrder;

export const Communication = db.entities.Communication;

export const Payroll = db.entities.Payroll;

export const Task = db.entities.Task;

export const Settings = db.entities.Settings;

export const Schedule = db.entities.Schedule;

export const Dispatch = db.entities.Dispatch;

export const Document = db.entities.Document;

export const JobChecklist = db.entities.JobChecklist;

export const Estimate = db.entities.Estimate;

export const PurchaseOrder = db.entities.PurchaseOrder;

export const Subcontractor = db.entities.Subcontractor;



// auth sdk:
export const User = db.auth;
