<?php

namespace App\Mail;

use App\Models\Chamado;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class RespostaChamadoMail extends Mailable
{
    use SerializesModels;

    public function __construct(public Chamado $chamado, public string $resposta, public string $link)
    {
        //
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Resposta ao seu chamado de suporte - Vênus');
    }

    public function content(): Content
    {
        return new Content(view: 'emails.resposta-chamado');
    }
}
