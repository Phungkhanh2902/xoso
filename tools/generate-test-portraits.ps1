param(
    [string]$OutputDirectory = (Join-Path $PSScriptRoot "..\dist\test-portraits"),
    [int]$Count = 100,
    [int]$Size = 512,
    [int]$Seed = 20261009
)

Add-Type -AssemblyName System.Drawing

$resolvedOutput = [System.IO.Path]::GetFullPath($OutputDirectory)
[System.IO.Directory]::CreateDirectory($resolvedOutput) | Out-Null
$random = [System.Random]::new($Seed)

$backgrounds = @('#F5B7B1', '#AED6F1', '#A9DFBF', '#F9E79F', '#D7BDE2', '#F5CBA7', '#A3E4D7', '#D6EAF8', '#FADBD8', '#E8DAEF')
$skins = @('#F6D0B1', '#E8B98F', '#D99B70', '#C9825B', '#A96543', '#7A452F', '#F2C6A0')
$hairs = @('#241C18', '#4A2C20', '#7A4B28', '#B06A32', '#D6B16C', '#1C1C25', '#8B3A3A')
$shirts = @('#2E86C1', '#884EA0', '#1E8449', '#D35400', '#C0392B', '#117A65', '#34495E', '#D4AC0D')
$accessories = @('none', 'none', 'none', 'glasses', 'round-glasses', 'earrings')

function New-Brush([string]$Color) {
    return [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($Color))
}

function New-Pen([string]$Color, [float]$Width) {
    $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml($Color), $Width)
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    return $pen
}

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$encoderParams = [System.Drawing.Imaging.EncoderParameters]::new(1)
$encoderParams.Param[0] = [System.Drawing.Imaging.EncoderParameter]::new([System.Drawing.Imaging.Encoder]::Quality, [long]92)

for ($index = 1; $index -le $Count; $index++) {
    $bitmap = [System.Drawing.Bitmap]::new($Size, $Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

    $bg = $backgrounds[$random.Next($backgrounds.Count)]
    $skin = $skins[$random.Next($skins.Count)]
    $hair = $hairs[$random.Next($hairs.Count)]
    $shirt = $shirts[$random.Next($shirts.Count)]
    $accessory = $accessories[$random.Next($accessories.Count)]
    $faceWidth = $random.Next(238, 287)
    $faceHeight = $random.Next(270, 313)
    $faceX = [int](($Size - $faceWidth) / 2)
    $faceY = $random.Next(108, 137)
    $eyeY = $faceY + $random.Next(105, 127)
    $eyeSpacing = $random.Next(58, 78)
    $centerX = [int]($Size / 2)

    $bgBrush = New-Brush $bg
    $graphics.FillRectangle($bgBrush, 0, 0, $Size, $Size)
    $bgBrush.Dispose()

    # Decorative background circles create visual variety while keeping faces readable.
    for ($dot = 0; $dot -lt 7; $dot++) {
        $alpha = $random.Next(20, 55)
        $dotColor = [System.Drawing.Color]::FromArgb($alpha, 255, 255, 255)
        $dotBrush = [System.Drawing.SolidBrush]::new($dotColor)
        $diameter = $random.Next(28, 92)
        $graphics.FillEllipse($dotBrush, $random.Next(-20, $Size - 20), $random.Next(-20, $Size - 20), $diameter, $diameter)
        $dotBrush.Dispose()
    }

    $shirtBrush = New-Brush $shirt
    $graphics.FillEllipse($shirtBrush, 72, 382, 368, 250)
    $shirtBrush.Dispose()

    $skinBrush = New-Brush $skin
    $graphics.FillRectangle($skinBrush, $centerX - 43, 350, 86, 83)
    $graphics.FillEllipse($skinBrush, $faceX, $faceY, $faceWidth, $faceHeight)
    $graphics.FillEllipse($skinBrush, $faceX - 13, $faceY + 135, 32, 61)
    $graphics.FillEllipse($skinBrush, $faceX + $faceWidth - 19, $faceY + 135, 32, 61)
    $skinBrush.Dispose()

    # Hair silhouettes: fringe, bob, curls, side part, or short crop.
    $hairBrush = New-Brush $hair
    $hairStyle = $random.Next(0, 5)
    switch ($hairStyle) {
        0 {
            $graphics.FillPie($hairBrush, $faceX - 9, $faceY - 36, $faceWidth + 18, 188, 180, 180)
            $graphics.FillPie($hairBrush, $faceX + 17, $faceY - 5, 118, 122, 190, 170)
        }
        1 {
            $graphics.FillEllipse($hairBrush, $faceX - 18, $faceY - 40, $faceWidth + 36, 166)
            $graphics.FillRectangle($hairBrush, $faceX - 18, $faceY + 48, 40, 206)
            $graphics.FillRectangle($hairBrush, $faceX + $faceWidth - 22, $faceY + 48, 40, 206)
        }
        2 {
            for ($curl = 0; $curl -lt 10; $curl++) {
                $cx = $faceX - 4 + (($curl % 5) * [int](($faceWidth + 8) / 5))
                $cy = $faceY - 35 + ([int]($curl / 5) * 43)
                $graphics.FillEllipse($hairBrush, $cx, $cy, 73, 73)
            }
        }
        3 {
            $graphics.FillPie($hairBrush, $faceX - 7, $faceY - 42, $faceWidth + 14, 196, 180, 180)
            $graphics.FillPie($hairBrush, $faceX + 77, $faceY - 18, $faceWidth - 48, 152, 187, 168)
        }
        4 {
            $graphics.FillPie($hairBrush, $faceX + 2, $faceY - 35, $faceWidth - 4, 152, 180, 180)
        }
    }
    $hairBrush.Dispose()

    $darkPen = New-Pen '#3B2B2B' 9
    $eyeBrush = New-Brush '#302626'
    $eyeRadius = $random.Next(13, 18)
    $leftEyeX = $centerX - $eyeSpacing
    $rightEyeX = $centerX + $eyeSpacing
    $graphics.FillEllipse($eyeBrush, $leftEyeX - $eyeRadius, $eyeY - $eyeRadius, $eyeRadius * 2, $eyeRadius * 2)
    $graphics.FillEllipse($eyeBrush, $rightEyeX - $eyeRadius, $eyeY - $eyeRadius, $eyeRadius * 2, $eyeRadius * 2)
    $eyeBrush.Dispose()

    $browOffset = $random.Next(26, 36)
    $graphics.DrawLine($darkPen, $leftEyeX - 23, $eyeY - $browOffset, $leftEyeX + 21, $eyeY - $browOffset + $random.Next(-5, 6))
    $graphics.DrawLine($darkPen, $rightEyeX - 21, $eyeY - $browOffset + $random.Next(-5, 6), $rightEyeX + 23, $eyeY - $browOffset)

    $nosePen = New-Pen '#B87962' 6
    $graphics.DrawArc($nosePen, $centerX - 15, $eyeY + 14, 30, 48, 50, 96)
    $nosePen.Dispose()

    $mouthY = $eyeY + $random.Next(78, 96)
    $mouthPen = New-Pen '#8E3B46' 8
    $expression = $random.Next(0, 3)
    if ($expression -eq 0) {
        $graphics.DrawArc($mouthPen, $centerX - 43, $mouthY - 20, 86, 54, 15, 150)
    } elseif ($expression -eq 1) {
        $graphics.DrawLine($mouthPen, $centerX - 32, $mouthY, $centerX + 32, $mouthY)
    } else {
        $graphics.DrawArc($mouthPen, $centerX - 38, $mouthY - 4, 76, 42, 200, 140)
    }
    $mouthPen.Dispose()

    $blushBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(65, 230, 92, 103))
    $graphics.FillEllipse($blushBrush, $leftEyeX - 39, $eyeY + 39, 42, 20)
    $graphics.FillEllipse($blushBrush, $rightEyeX - 3, $eyeY + 39, 42, 20)
    $blushBrush.Dispose()

    if ($accessory -eq 'glasses' -or $accessory -eq 'round-glasses') {
        $glassPen = New-Pen '#34495E' 7
        if ($accessory -eq 'round-glasses') {
            $graphics.DrawEllipse($glassPen, $leftEyeX - 32, $eyeY - 29, 64, 58)
            $graphics.DrawEllipse($glassPen, $rightEyeX - 32, $eyeY - 29, 64, 58)
        } else {
            $graphics.DrawRectangle($glassPen, $leftEyeX - 35, $eyeY - 27, 70, 54)
            $graphics.DrawRectangle($glassPen, $rightEyeX - 35, $eyeY - 27, 70, 54)
        }
        $graphics.DrawLine($glassPen, $leftEyeX + 32, $eyeY, $rightEyeX - 32, $eyeY)
        $glassPen.Dispose()
    } elseif ($accessory -eq 'earrings') {
        $jewelBrush = New-Brush '#F4D03F'
        $graphics.FillEllipse($jewelBrush, $faceX - 4, $faceY + 186, 18, 24)
        $graphics.FillEllipse($jewelBrush, $faceX + $faceWidth - 14, $faceY + 186, 18, 24)
        $jewelBrush.Dispose()
    }

    $darkPen.Dispose()
    $graphics.Dispose()

    $fileName = 'NV{0:D3}.jpg' -f $index
    $outputPath = Join-Path $resolvedOutput $fileName
    $bitmap.Save($outputPath, $jpegCodec, $encoderParams)
    $bitmap.Dispose()
}

$encoderParams.Dispose()
Write-Output "Generated $Count JPG portraits in $resolvedOutput"
