<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class Admin extends Model
{
    use Notifiable;

    protected $table = 'tbadmin';
    protected $primaryKey = 'codAdmin';
    public $timestamps = false;
}