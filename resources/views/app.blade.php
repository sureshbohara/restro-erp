<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <title inertia>{{ setting('company_name', config('app.name', 'Restro Nepal')) }}</title>

    <link rel="icon" type="image/x-icon" href="{{ asset(setting('company_favicon', 'images/favicon.ico')) }}">
    <link rel="apple-touch-icon" href="{{ asset(setting('company_logo', 'images/logo.png')) }}">


    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600&display=swap" rel="stylesheet" />


    @routes
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @inertiaHead
</head>
<body class="font-sans antialiased bg-gray-50">
    
    @inertia
    
</body>
</html>