<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue;

class OrderPlaced extends Mailable
{
    use Queueable, SerializesModels;

    public $order;
    public $type;

    public function __construct($order, $type = 'customer')
    {
        $this->order = $order;
        $this->type = $type;
    }

    public function build()
    {
        if ($this->type === 'admin') {
            return $this->subject('🔔 New Order Received - ' . $this->order->order_number)
                ->view('emails.order-admin');
        }

        return $this->subject('✅ Order Confirmed - ' . $this->order->order_number)
            ->view('emails.order-customer');
    }
}
