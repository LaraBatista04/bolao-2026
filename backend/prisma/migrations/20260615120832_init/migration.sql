-- CreateTable
CREATE TABLE `usuarios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `senha` VARCHAR(255) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `usuarios_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `jogos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fixture_id` INTEGER NOT NULL,
    `time_casa` VARCHAR(100) NOT NULL,
    `time_fora` VARCHAR(100) NOT NULL,
    `escudo_casa` VARCHAR(255) NULL,
    `escudo_fora` VARCHAR(255) NULL,
    `gols_casa` INTEGER NULL,
    `gols_fora` INTEGER NULL,
    `data_jogo` DATETIME(3) NOT NULL,
    `status` VARCHAR(50) NOT NULL,

    UNIQUE INDEX `jogos_fixture_id_key`(`fixture_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `palpites` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `usuario_id` INTEGER NOT NULL,
    `jogo_id` INTEGER NOT NULL,
    `palpite_casa` INTEGER NOT NULL,
    `palpite_fora` INTEGER NOT NULL,
    `pontos` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `palpites_usuario_id_jogo_id_key`(`usuario_id`, `jogo_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `palpites` ADD CONSTRAINT `palpites_usuario_id_fkey` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `palpites` ADD CONSTRAINT `palpites_jogo_id_fkey` FOREIGN KEY (`jogo_id`) REFERENCES `jogos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
