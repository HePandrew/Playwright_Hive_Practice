const {test, expect} = require('@playwright/test');
const {login}=require('../pageObjects/login');
const input = require('../testDataFiles/Credentials.json');

test('add new appointment', async ({page})=>
    {
    const Email = input.username.PAT;
    const Password = input.password.PAT;
    const doctorName = "jijj, bn";

    const LoginClass = new login(page);
    await LoginClass.PageURL();
    await LoginClass.EmailLogin(Email, Password);
    await page.waitForLoadState('networkidle');
    await page.locator(".nav-pills li a").nth(1).click();
    await page.locator("//a[contains(text(),'Book New')]").click();
    await page.locator("[formcontrolname='specialist']").click();
    //await page.locator("[role='searchbox']").fill("Kideny");
    await page.locator("[aria-label='Home Care']").click();
    await page.locator("[formcontrolname='specialist']").click();
    await page.getByRole("button",{name:"Search"}).click();
    const docName = await page.locator(`//a[@aria-current='page'][contains(text(),'${doctorName}')]`);
    await docName.click();
    await page.locator("//a[contains(text(),'Save this Doctor and Continue')]").click();
    await page.locator("#reason").fill("smoke test -pw");
    const timeSlot = await page.locator("//*[@id='newbook']/descendant::ul/li[not(contains(@class,'div-disabled'))]").nth(0);
    if(timeSlot.isDisabled){
        await page.locator('.date-box').nth(1).click();
        console.log(await timeSlot.textContent());
        await timeSlot.click();

        console.log('next date');
    }
    else{
        console.log(await timeSlot.textContent());
        await timeSlot.click();
        console.log("current date");
    }
    await page.locator("[type='submit']").click();

    //payment page
    await LoginClass.paymentPage();
    await page.waitForSelector('tbody.fw-medium tr', { state: 'visible' });
    await page.waitForTimeout(2000);

    const appRows = await page.locator('tbody.fw-medium tr').all();

    for(let i=0;i<appRows.length;i++){
        const time = await appRows[i].locator("//i[contains(@class,'flaticon-clock')]/parent::span").textContent();
        console.log(time);
    }

    await page.locator('')
    //tbody.fw-medium tr td span i.flaticon-clock



    await page.pause();



    })