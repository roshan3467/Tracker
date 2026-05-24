import nodemailer from 'nodemailer';
import type { Task } from '@shared/schema';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendTaskAssignmentEmail(task: Task, assignedToEmail: string, assignedByName?: string) {
  const from = process.env.SMTP_FROM || '"TaskFlow" <no-reply@taskflow.com>';
  
  const htmlContent = `
    <h2>New Task Assigned: ${task.title}</h2>
    <p><strong>Description:</strong> ${task.description || 'No description'}</p>
    <p><strong>Priority:</strong> ${task.priority}</p>
    <p><strong>Due Date:</strong> ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'None'}</p>
    <p><strong>Assigned By:</strong> ${assignedByName || 'System'}</p>
  `;

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('[Email Simulation] Email would have been sent:');
    console.log(`To: ${assignedToEmail}`);
    console.log(`Subject: New Task Assigned - ${task.title}`);
    console.log(htmlContent);
    return;
  }

  try {
    await transporter.sendMail({
      from,
      to: assignedToEmail,
      subject: `New Task Assigned: ${task.title}`,
      html: htmlContent,
    });
    console.log(`Email sent to ${assignedToEmail} for task ${task.id}`);
  } catch (error) {
    console.error('Failed to send email:', error);
  }
}
