<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\FormSubmissionController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\FileController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Authentication routes
Route::post('/register', [UserController::class, 'register']);
Route::post('/verify-otp', [UserController::class, 'verifyOtp']);
Route::post('/resend-otp', [UserController::class, 'resendOtp']);
Route::post('/login', [UserController::class, 'login']);

// Form submission routes
Route::middleware('auth:sanctum')->group(function () {
    // User routes
    Route::get('/user', [UserController::class, 'user']);
    Route::post('/logout', [UserController::class, 'logout']);
    Route::put('/user/{user}', [UserController::class, 'update']);
    
    // Form submission routes
    Route::get('/form-submissions', [FormSubmissionController::class, 'index']);
    Route::get('/form-submissions/my', [FormSubmissionController::class, 'mySubmissions']);
    Route::post('/form-submissions', [FormSubmissionController::class, 'store']);
    Route::get('/form-submissions/{formSubmission}', [FormSubmissionController::class, 'show']);
    Route::put('/form-submissions/{formSubmission}', [FormSubmissionController::class, 'update']);
    Route::delete('/form-submissions/{formSubmission}', [FormSubmissionController::class, 'destroy']);
    
    // File routes
    Route::get('/files', [FileController::class, 'index']);
    Route::post('/files', [FileController::class, 'store']);
    Route::get('/files/{file}', [FileController::class, 'show']);
    Route::put('/files/{file}', [FileController::class, 'update']);
    Route::delete('/files/{file}', [FileController::class, 'destroy']);
    Route::get('/files/{file}/download', [FileController::class, 'download']);
});