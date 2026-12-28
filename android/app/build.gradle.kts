plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "cm.guardian.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "cm.guardian.app"
        // Android 8 et plus pour la couche 1. La couche 3 (images) exigera Android 11.
        minSdk = 26
        targetSdk = 35
        // versionCode doit toujours augmenter (sinon le téléphone refuse la mise à jour).
        // versionName suit la règle du README racine (« Numéros de version »).
        versionCode = 13
        versionName = "1.0.0"
    }

    signingConfigs {
        // Clé de TEST partagée par l'équipe et par GitHub Actions : chaque APK de test
        // se met à jour par-dessus le précédent. Elle n'est pas secrète et ne doit
        // jamais servir pour le Play Store, qui aura sa propre clé, hors du dépôt.
        getByName("debug") {
            storeFile = file("test-signing.p12")
            storeType = "PKCS12"
            storePassword = "guardian-test"
            keyAlias = "guardian"
            keyPassword = "guardian-test"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    jvmToolchain(17)
}

dependencies {
    // Aucune bibliothèque externe dans l'appli : uniquement Android et Kotlin.
    testImplementation("junit:junit:4.13.2")
}
