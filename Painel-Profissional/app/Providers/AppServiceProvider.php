<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
<<<<<<< HEAD
        //
=======
        // Admin e profissional guardam os arquivos enviados (fotos, documentos, capas, anexos)
        // na mesma pasta quando VENUS_STORAGE_PUBLIC está definido nos dois .env.
        if ($pasta = config('venus.storage_publico')) {
            config(['filesystems.disks.public.root' => $pasta]);
        }
>>>>>>> bd1144e (atualiza tudo)
    }
}
