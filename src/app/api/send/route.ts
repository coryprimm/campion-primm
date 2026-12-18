// app/api/send/route.ts

import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    const { first_name, last_name, email, message } = await req.json();

    // Add logging for debugging
    console.log('API Key present:', !!process.env.RESEND_API_KEY);
    console.log('Form data received:', {
        first_name,
        last_name,
        email,
        message,
    });

    try {
        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            },
            body: JSON.stringify({
                // IMPORTANT: Change this to your verified domain in production
                // onboarding@resend.dev only works for testing
                from: 'Contact Form <onboarding@resend.dev>',
                to: ['corypr1mm@yahoo.com'],
                subject: `New Contact Form Submission from ${first_name} ${last_name}`,
                html: `
                    <h2>New Contact Form Submission</h2>
                    <p><strong>Name:</strong> ${first_name} ${last_name}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <p><strong>Message:</strong></p>
                    <p>${message}</p>
                `,
                // Optional: also include plain text version
                text: `
Name: ${first_name} ${last_name}
Email: ${email}
Message: ${message}
                `,
            }),
        });

        const data = await res.json();

        if (!res.ok) {
            console.error('Resend API error:', data);
            throw new Error(data.message || 'Failed to send email');
        }

        console.log('Email sent successfully:', data);
        return NextResponse.json({ success: true, data });
    } catch (error) {
        console.error('Email sending error:', error);
        return NextResponse.json(
            { error: 'Failed to send email' },
            { status: 500 }
        );
    }
}
