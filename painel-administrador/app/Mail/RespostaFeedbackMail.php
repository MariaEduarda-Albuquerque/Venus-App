<?php

namespace App\Mail;

use App\Models\Feedback;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class RespostaFeedbackMail extends Mailable
{
    use SerializesModels;

    public function __construct(public Feedback $feedback, public string $resposta)
    {
        //
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Resposta ao seu feedback - Vênus');
    }

    public function content(): Content
    {
        return new Content(view: 'emails.resposta-feedback');
    }
}
