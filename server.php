<?php
    $rawData = file_get_contents("php://input");
    file_put_contents("playerProfile.json", $rawData);
    echo $rawData;
?>